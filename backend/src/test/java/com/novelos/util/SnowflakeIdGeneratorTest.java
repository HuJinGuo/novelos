package com.novelos.util;

import org.junit.jupiter.api.Test;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import static org.junit.jupiter.api.Assertions.*;

/**
 * 雪花算法 ID 生成器测试类
 */
public class SnowflakeIdGeneratorTest {

    @Test
    public void testBasicGeneration() {
        SnowflakeIdGenerator generator = SnowflakeIdGenerator.getInstance();

        // 生成10个ID
        for (int i = 0; i < 10; i++) {
            long id = generator.nextId();
            System.out.println(SnowflakeIdGenerator.formatId(id));
            assertTrue(id > 0, "ID 应该大于 0");
        }
    }

    @Test
    public void testUniqueness() {
        SnowflakeIdGenerator generator = SnowflakeIdGenerator.getInstance();
        Set<Long> ids = new HashSet<>();

        // 生成10000个ID，检查唯一性
        int count = 10000;
        for (int i = 0; i < count; i++) {
            long id = generator.nextId();
            assertTrue(ids.add(id), "ID 应该唯一: " + id);
        }

        assertEquals(count, ids.size(), "应该生成 " + count + " 个唯一ID");
    }

    @Test
    public void testOrdering() {
        SnowflakeIdGenerator generator = SnowflakeIdGenerator.getInstance();

        long previousId = 0;
        for (int i = 0; i < 1000; i++) {
            long id = generator.nextId();
            assertTrue(id > previousId, "ID 应该递增");
            previousId = id;
        }
    }

    @Test
    public void testConcurrency() throws InterruptedException {
        SnowflakeIdGenerator generator = SnowflakeIdGenerator.getInstance();
        int threadCount = 10;
        int idsPerThread = 1000;

        Set<Long> ids = new HashSet<>();
        CountDownLatch latch = new CountDownLatch(threadCount);
        ExecutorService executor = Executors.newFixedThreadPool(threadCount);

        for (int i = 0; i < threadCount; i++) {
            executor.submit(() -> {
                try {
                    for (int j = 0; j < idsPerThread; j++) {
                        long id = generator.nextId();
                        synchronized (ids) {
                            assertTrue(ids.add(id), "并发环境下 ID 应该唯一");
                        }
                    }
                } finally {
                    latch.countDown();
                }
            });
        }

        latch.await();
        executor.shutdown();

        assertEquals(threadCount * idsPerThread, ids.size(),
                "应该生成 " + (threadCount * idsPerThread) + " 个唯一ID");
    }

    @Test
    public void testParsing() {
        SnowflakeIdGenerator generator = SnowflakeIdGenerator.getInstance();
        long id = generator.nextId();

        // 解析ID
        long timestamp = SnowflakeIdGenerator.parseTimestamp(id);
        long datacenterId = SnowflakeIdGenerator.parseDatacenterId(id);
        long workerId = SnowflakeIdGenerator.parseWorkerId(id);
        long sequence = SnowflakeIdGenerator.parseSequence(id);

        System.out.println("ID: " + id);
        System.out.println("时间戳: " + timestamp);
        System.out.println("数据中心ID: " + datacenterId);
        System.out.println("工作机器ID: " + workerId);
        System.out.println("序列号: " + sequence);

        assertTrue(timestamp > 0, "时间戳应该有效");
        assertTrue(datacenterId >= 0 && datacenterId <= 31, "数据中心ID应该在0-31之间");
        assertTrue(workerId >= 0 && workerId <= 31, "工作机器ID应该在0-31之间");
        assertTrue(sequence >= 0 && sequence <= 4095, "序列号应该在0-4095之间");
    }

    @Test
    public void testPerformance() {
        SnowflakeIdGenerator generator = SnowflakeIdGenerator.getInstance();
        int count = 100000;

        long startTime = System.currentTimeMillis();
        for (int i = 0; i < count; i++) {
            generator.nextId();
        }
        long endTime = System.currentTimeMillis();

        long duration = endTime - startTime;
        double idsPerSecond = (count * 1000.0) / duration;

        System.out.println("生成 " + count + " 个ID 耗时: " + duration + "ms");
        System.out.println("每秒生成: " + String.format("%.0f", idsPerSecond) + " 个ID");

        assertTrue(duration < 5000, "生成10万个ID应该在5秒内完成");
    }
}
