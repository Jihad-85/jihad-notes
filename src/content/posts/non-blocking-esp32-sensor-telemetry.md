---
title: "Preventing Data Drops in High-Frequency ESP32 Sensor Telemetry"
date: "2025-02-14"
category: "Lesson"
lessonNumber: "001"
description: "Sampling IMU and environmental sensors reliably on a dual-core ESP32 using a lock-free SPSC ring buffer on Core 0 and non-blocking flash or UDP logging on Core 1."
tags: ["Embedded", "ESP32", "Systems", "C++"]
version: "v1.0 (evergreen)"
evergreen: true
curatedRank: 1
initialLikes: 18
---

When sampling an IMU at `400 Hz`–`1000 Hz` alongside barometric or environmental sensors on an ESP32, the quickest way to drop frames is to run SPI/I2C reads and storage or network I/O inside the same task loop. SPI flash writes, Wi-Fi TX retries, and UDP socket buffers regularly stall for several milliseconds—more than enough time to overflow a hardware FIFO or skew your integration interval (`dt`).

Splitting acquisition and logging across the ESP32's two Xtensa cores—connected by a single-producer, single-consumer (SPSC) lock-free ring buffer—isolates real-time sampling from variable I/O latency.

## Separating Real-Time Sampling from Slow I/O

On FreeRTOS, pinning the sensor acquisition task to **Core 0** (or dedicating **Core 1** when Wi-Fi/BLE protocol tasks occupy Core 0) with deterministic timing ensures the sampling loop never blocks on flash erases or packet transmission.

> “Never let your sample clock wait on a storage medium or a radio stack. Buffer fixed-size frames in SRAM and drain them in batches on the opposite core.”

In practice, keep the ISR or high-priority sampling task focused strictly on three steps:

1. Latch the microsecond timestamp (`esp_timer_get_time()`) immediately after the data-ready interrupt fires.
2. Read the fixed-size sensor register burst over SPI or fast-mode I2C.
3. Push the struct into an SRAM ring buffer without taking a mutex.

## Lock-Free SPSC Ring Buffer in C++

Because exactly one task produces frames and one task consumes them, we only need acquire/release ordering on two atomic indices (`head_` and `tail_`). Keeping the slot capacity a power of two lets index wrap-around compile down to a single bitwise mask.

```cpp:ring_buffer.hpp
#include <atomic>
#include <array>
#include <cstddef>
#include <cstdint>

struct TelemetryFrame {
    uint64_t timestamp_us;
    float accel[3];
    float gyro[3];
    float pressure_pa;
};

template <typename T, size_t Capacity>
class SpscRingBuffer {
    static_assert((Capacity & (Capacity - 1)) == 0, "Capacity must be a power of 2");

public:
    bool push(const T& item) noexcept {
        const size_t head = head_.load(std::memory_order_relaxed);
        const size_t next = (head + 1) & (Capacity - 1);

        if (next == tail_.load(std::memory_order_acquire)) {
            dropped_.fetch_add(1, std::memory_order_relaxed);
            return false; // Buffer full
        }

        buffer_[head] = item;
        head_.store(next, std::memory_order_release);
        return true;
    }

    bool pop(T& out) noexcept {
        const size_t tail = tail_.load(std::memory_order_relaxed);
        if (tail == head_.load(std::memory_order_acquire)) {
            return false; // Buffer empty
        }

        out = buffer_[tail];
        tail_.store((tail + 1) & (Capacity - 1), std::memory_order_release);
        return true;
    }

    uint32_t dropped_count() const noexcept {
        return dropped_.load(std::memory_order_relaxed);
    }

private:
    alignas(32) std::atomic<size_t> head_{0};
    alignas(32) std::atomic<size_t> tail_{0};
    std::atomic<uint32_t> dropped_{0};
    std::array<T, Capacity> buffer_{};
};
```

## Pinning Producer and Consumer Tasks Across Cores

With the ring buffer allocated statically in internal SRAM (avoiding PSRAM cache latency on the hot path), we bind the sensor sampler to one core and the batching logger to the other.

```cpp:telemetry_tasks.cpp
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "esp_timer.h"

static SpscRingBuffer<TelemetryFrame, 512> g_ring;

void sensor_sampler_task(void* arg) {
    TickType_t last_wake = xTaskGetTickCount();
    const TickType_t period = pdMS_TO_TICKS(2); // 500 Hz loop

    for (;;) {
        TelemetryFrame frame{};
        frame.timestamp_us = static_cast<uint64_t>(esp_timer_get_time());
        // read_imu_burst(frame.accel, frame.gyro);
        // read_barometer(&frame.pressure_pa);

        g_ring.push(frame);
        vTaskDelayUntil(&last_wake, period);
    }
}

void telemetry_logger_task(void* arg) {
    TelemetryFrame batch[32];

    for (;;) {
        size_t count = 0;
        while (count < 32 && g_ring.pop(batch[count])) {
            ++count;
        }

        if (count > 0) {
            // Flush batch to LittleFS/SD or non-blocking UDP socket
            // flush_telemetry_batch(batch, count);
        } else {
            vTaskDelay(pdMS_TO_TICKS(5));
        }
    }
}

extern "C" void app_main() {
    xTaskCreatePinnedToCore(sensor_sampler_task, "sampler", 4096, nullptr, 5, nullptr, 0);
    xTaskCreatePinnedToCore(telemetry_logger_task, "logger", 4096, nullptr, 2, nullptr, 1);
}
```

## Practical Sizing Checklist

| Parameter | Typical Choice | Why It Matters |
| --- | --- | --- |
| Ring capacity | `512` frames (~20 KB SRAM) | Absorbs ~1 second of 500 Hz samples during flash page erases |
| Flush batch size | `16`–`64` frames | Amortizes UDP packet headers and flash write overhead |
| Drop counter | Atomic `uint32_t` | Exposes backpressure silently in telemetry status packets |

Keeping the sampler core isolated and batching writes on the second core eliminates silent jitter spikes while making buffer overruns immediately observable through `dropped_count()`.
