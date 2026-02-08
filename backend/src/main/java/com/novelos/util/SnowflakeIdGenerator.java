package com.novelos.util;

/**
 * 雪花算法 ID 生成器
 * 
 * 64位 ID 结构:
 * 0 - 41位时间戳 - 10位工作机器ID - 12位序列号
 * 
 * - 1位符号位（固定为0）
 * - 41位时间戳（毫秒级，可用69年）
 * - 10位机器ID（5位数据中心ID + 5位工作机器ID，支持1024个节点）
 * - 12位序列号（同一毫秒内可生成4096个ID）
 * 
 * 特点：
 * - 趋势递增，有序
 * - 不依赖数据库，性能高
 * - 分布式环境下唯一
 */
public class SnowflakeIdGenerator {

    // ==============================常量==============================

    /** 起始时间戳 (2024-01-01 00:00:00) */
    private static final long START_TIMESTAMP = 1704067200000L;

    /** 机器ID所占的位数 */
    private static final long WORKER_ID_BITS = 5L;

    /** 数据中心ID所占的位数 */
    private static final long DATACENTER_ID_BITS = 5L;

    /** 序列号所占的位数 */
    private static final long SEQUENCE_BITS = 12L;

    /** 机器ID最大值 (2^5 - 1 = 31) */
    private static final long MAX_WORKER_ID = ~(-1L << WORKER_ID_BITS);

    /** 数据中心ID最大值 (2^5 - 1 = 31) */
    private static final long MAX_DATACENTER_ID = ~(-1L << DATACENTER_ID_BITS);

    /** 序列号最大值 (2^12 - 1 = 4095) */
    private static final long MAX_SEQUENCE = ~(-1L << SEQUENCE_BITS);

    /** 机器ID左移位数 */
    private static final long WORKER_ID_SHIFT = SEQUENCE_BITS;

    /** 数据中心ID左移位数 */
    private static final long DATACENTER_ID_SHIFT = SEQUENCE_BITS + WORKER_ID_BITS;

    /** 时间戳左移位数 */
    private static final long TIMESTAMP_SHIFT = SEQUENCE_BITS + WORKER_ID_BITS + DATACENTER_ID_BITS;

    // ==============================实例变量==============================

    /** 工作机器ID (0-31) */
    private final long workerId;

    /** 数据中心ID (0-31) */
    private final long datacenterId;

    /** 序列号 (0-4095) */
    private long sequence = 0L;

    /** 上次生成ID的时间戳 */
    private long lastTimestamp = -1L;

    // ==============================单例==============================

    private static volatile SnowflakeIdGenerator instance;

    /**
     * 获取单例实例
     * 默认使用 workerId=0, datacenterId=0
     */
    public static SnowflakeIdGenerator getInstance() {
        if (instance == null) {
            synchronized (SnowflakeIdGenerator.class) {
                if (instance == null) {
                    instance = new SnowflakeIdGenerator(0L, 0L);
                }
            }
        }
        return instance;
    }

    /**
     * 获取单例实例（指定机器ID和数据中心ID）
     * 
     * @param workerId     工作机器ID (0-31)
     * @param datacenterId 数据中心ID (0-31)
     */
    public static SnowflakeIdGenerator getInstance(long workerId, long datacenterId) {
        if (instance == null) {
            synchronized (SnowflakeIdGenerator.class) {
                if (instance == null) {
                    instance = new SnowflakeIdGenerator(workerId, datacenterId);
                }
            }
        }
        return instance;
    }

    // ==============================构造函数==============================

    /**
     * 构造函数
     * 
     * @param workerId     工作机器ID (0-31)
     * @param datacenterId 数据中心ID (0-31)
     */
    private SnowflakeIdGenerator(long workerId, long datacenterId) {
        if (workerId > MAX_WORKER_ID || workerId < 0) {
            throw new IllegalArgumentException(
                    String.format("Worker ID 必须在 0 到 %d 之间", MAX_WORKER_ID));
        }
        if (datacenterId > MAX_DATACENTER_ID || datacenterId < 0) {
            throw new IllegalArgumentException(
                    String.format("Datacenter ID 必须在 0 到 %d 之间", MAX_DATACENTER_ID));
        }
        this.workerId = workerId;
        this.datacenterId = datacenterId;
    }

    // ==============================核心方法==============================

    /**
     * 生成下一个ID（线程安全）
     * 
     * @return 唯一的64位长整型ID
     */
    public synchronized long nextId() {
        long timestamp = getCurrentTimestamp();

        // 时钟回拨检测
        if (timestamp < lastTimestamp) {
            throw new RuntimeException(
                    String.format("时钟回拨异常。拒绝生成ID %d 毫秒", lastTimestamp - timestamp));
        }

        // 同一毫秒内
        if (timestamp == lastTimestamp) {
            // 序列号自增
            sequence = (sequence + 1) & MAX_SEQUENCE;
            // 序列号溢出，等待下一毫秒
            if (sequence == 0) {
                timestamp = waitNextMillis(lastTimestamp);
            }
        } else {
            // 不同毫秒，序列号重置
            sequence = 0L;
        }

        lastTimestamp = timestamp;

        // 组装64位ID
        return ((timestamp - START_TIMESTAMP) << TIMESTAMP_SHIFT)
                | (datacenterId << DATACENTER_ID_SHIFT)
                | (workerId << WORKER_ID_SHIFT)
                | sequence;
    }

    /**
     * 获取当前时间戳（毫秒）
     */
    private long getCurrentTimestamp() {
        return System.currentTimeMillis();
    }

    /**
     * 等待下一毫秒
     * 
     * @param lastTimestamp 上次生成ID的时间戳
     * @return 当前时间戳
     */
    private long waitNextMillis(long lastTimestamp) {
        long timestamp = getCurrentTimestamp();
        while (timestamp <= lastTimestamp) {
            timestamp = getCurrentTimestamp();
        }
        return timestamp;
    }

    // ==============================工具方法==============================

    /**
     * 解析ID，获取时间戳
     * 
     * @param id 雪花ID
     * @return 生成该ID时的时间戳（毫秒）
     */
    public static long parseTimestamp(long id) {
        return (id >> TIMESTAMP_SHIFT) + START_TIMESTAMP;
    }

    /**
     * 解析ID，获取数据中心ID
     * 
     * @param id 雪花ID
     * @return 数据中心ID
     */
    public static long parseDatacenterId(long id) {
        return (id >> DATACENTER_ID_SHIFT) & MAX_DATACENTER_ID;
    }

    /**
     * 解析ID，获取工作机器ID
     * 
     * @param id 雪花ID
     * @return 工作机器ID
     */
    public static long parseWorkerId(long id) {
        return (id >> WORKER_ID_SHIFT) & MAX_WORKER_ID;
    }

    /**
     * 解析ID，获取序列号
     * 
     * @param id 雪花ID
     * @return 序列号
     */
    public static long parseSequence(long id) {
        return id & MAX_SEQUENCE;
    }

    /**
     * 格式化输出ID信息（用于调试）
     * 
     * @param id 雪花ID
     * @return ID详细信息
     */
    public static String formatId(long id) {
        return String.format(
                "ID: %d | 时间: %tF %<tT | 数据中心: %d | 机器: %d | 序列: %d",
                id,
                parseTimestamp(id),
                parseDatacenterId(id),
                parseWorkerId(id),
                parseSequence(id));
    }
}
