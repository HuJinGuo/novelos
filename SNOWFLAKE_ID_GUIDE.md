# 雪花算法 ID 生成器使用指南

## 概述

`SnowflakeIdGenerator` 是一个基于雪花算法的分布式 ID 生成器，用于替代数据库的自增 ID。

## 特点

- ✅ **全局唯一**：分布式环境下保证 ID 唯一
- ✅ **趋势递增**：ID 按时间顺序递增，有利于数据库索引
- ✅ **高性能**：不依赖数据库，本地生成，性能极高（每秒可生成数百万个 ID）
- ✅ **信息丰富**：ID 中包含时间戳、机器 ID 等信息
- ✅ **线程安全**：支持多线程并发调用

## ID 结构

64位 ID 组成：

```
0 - 41位时间戳 - 10位机器ID - 12位序列号

┌─┬─────────────────────────────────────────┬─────────────┬─────────────┐
│0│          41位时间戳（毫秒）              │ 10位机器ID  │ 12位序列号  │
└─┴─────────────────────────────────────────┴─────────────┴─────────────┘
  1bit        41bits                           10bits        12bits
  符号位      可用69年                         1024个节点    4096个/毫秒
```

## 基本使用

### 1. 获取单例实例

```java
// 方式1：使用默认配置（workerId=0, datacenterId=0）
SnowflakeIdGenerator generator = SnowflakeIdGenerator.getInstance();

// 方式2：指定机器ID和数据中心ID（分布式环境推荐）
SnowflakeIdGenerator generator = SnowflakeIdGenerator.getInstance(1L, 0L);
```

### 2. 生成 ID

```java
long id = generator.nextId();
System.out.println("生成的ID: " + id);
// 输出示例: 生成的ID: 1234567890123456789
```

### 3. 解析 ID

```java
long id = generator.nextId();

// 解析时间戳
long timestamp = SnowflakeIdGenerator.parseTimestamp(id);
System.out.println("生成时间: " + new Date(timestamp));

// 解析数据中心ID
long datacenterId = SnowflakeIdGenerator.parseDatacenterId(id);

// 解析工作机器ID
long workerId = SnowflakeIdGenerator.parseWorkerId(id);

// 解析序列号
long sequence = SnowflakeIdGenerator.parseSequence(id);

// 格式化输出（调试用）
String info = SnowflakeIdGenerator.formatId(id);
System.out.println(info);
// 输出示例: ID: 1234567890123456789 | 时间: 2024-01-15 10:30:45 | 数据中心: 0 | 机器: 1 | 序列: 123
```

## 在 Service 中使用

### 示例：创建项目时生成 ID

```java
@Service
public class ProjectService {
    
    private final SnowflakeIdGenerator idGenerator = SnowflakeIdGenerator.getInstance();
    
    public Project createProject(String title) {
        Project project = new Project();
        project.setId(idGenerator.nextId());  // 使用雪花算法生成ID
        project.setTitle(title);
        project.setStatus("INIT");
        project.setCreatedAt(new Date());
        
        projectMapper.insert(project);
        return project;
    }
}
```

### 示例：创建世界观时生成 ID

```java
@Service
public class WorldSettingService {
    
    private final SnowflakeIdGenerator idGenerator = SnowflakeIdGenerator.getInstance();
    
    public WorldSetting createWorldSetting(Long projectId, WorldData data) {
        WorldSetting ws = new WorldSetting();
        ws.setId(idGenerator.nextId());  // 生成ID
        ws.setProjectId(projectId);
        ws.setVersionNumber(1);
        ws.setTitle(data.getCore().getTitle());
        // ... 设置其他字段
        
        worldSettingMapper.insert(ws);
        return ws;
    }
}
```

## 数据库配置

### 修改表结构（使用 BIGINT 而非 AUTO_INCREMENT）

```sql
-- 旧的方式（不推荐）
CREATE TABLE projects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ...
);

-- 新的方式（推荐）
CREATE TABLE projects (
    id BIGINT PRIMARY KEY,  -- 不使用 AUTO_INCREMENT
    ...
);

-- 或者保留 AUTO_INCREMENT 但不使用它
CREATE TABLE projects (
    id BIGINT PRIMARY KEY,
    ...
);
```

### MyBatis Mapper 配置

```xml
<!-- 不需要 useGeneratedKeys -->
<insert id="insert">
    INSERT INTO projects (id, title, status, created_at)
    VALUES (#{id}, #{title}, #{status}, #{createdAt})
</insert>

<!-- 或者使用注解 -->
@Insert("INSERT INTO projects (id, title, status, created_at) " +
        "VALUES (#{id}, #{title}, #{status}, #{createdAt})")
int insert(Project project);
```

## 分布式环境配置

在分布式环境下，每个节点应该有唯一的 `workerId` 和 `datacenterId`：

### 方式1：通过配置文件

```yaml
# application.yml
snowflake:
  worker-id: 1
  datacenter-id: 0
```

```java
@Configuration
public class SnowflakeConfig {
    
    @Value("${snowflake.worker-id:0}")
    private long workerId;
    
    @Value("${snowflake.datacenter-id:0}")
    private long datacenterId;
    
    @Bean
    public SnowflakeIdGenerator snowflakeIdGenerator() {
        return SnowflakeIdGenerator.getInstance(workerId, datacenterId);
    }
}
```

### 方式2：通过环境变量

```bash
export WORKER_ID=1
export DATACENTER_ID=0
```

```java
long workerId = Long.parseLong(System.getenv().getOrDefault("WORKER_ID", "0"));
long datacenterId = Long.parseLong(System.getenv().getOrDefault("DATACENTER_ID", "0"));
SnowflakeIdGenerator generator = SnowflakeIdGenerator.getInstance(workerId, datacenterId);
```

### 方式3：基于 IP 地址自动分配

```java
public class SnowflakeConfig {
    
    public static long getWorkerIdFromIp() {
        try {
            InetAddress ip = InetAddress.getLocalHost();
            byte[] ipBytes = ip.getAddress();
            return ((ipBytes[ipBytes.length - 2] & 0xFF) << 8) 
                 | (ipBytes[ipBytes.length - 1] & 0xFF) % 32;
        } catch (Exception e) {
            return 0L;
        }
    }
}
```

## 性能测试

```java
public class PerformanceTest {
    public static void main(String[] args) {
        SnowflakeIdGenerator generator = SnowflakeIdGenerator.getInstance();
        int count = 1000000;  // 100万
        
        long start = System.currentTimeMillis();
        for (int i = 0; i < count; i++) {
            generator.nextId();
        }
        long end = System.currentTimeMillis();
        
        System.out.println("生成 " + count + " 个ID 耗时: " + (end - start) + "ms");
        System.out.println("平均每秒生成: " + (count * 1000L / (end - start)) + " 个ID");
    }
}
```

**预期性能**：

- 单线程：每秒可生成 **200万+** 个 ID
- 多线程：每秒可生成 **500万+** 个 ID

## 注意事项

### 1. 时钟回拨问题

如果服务器时钟发生回拨，会抛出异常：

```java
RuntimeException: 时钟回拨异常。拒绝生成ID 100 毫秒
```

**解决方案**：

- 使用 NTP 同步时钟，避免大幅度时钟调整
- 在生产环境禁用手动时间调整
- 可以考虑使用逻辑时钟而非系统时钟

### 2. 机器 ID 冲突

在分布式环境下，确保每个节点的 `workerId` 和 `datacenterId` 组合唯一。

### 3. ID 长度

雪花算法生成的是 64 位长整型（`long`），在某些场景下需要注意：

- JavaScript 的 `Number` 类型只能安全表示 53 位整数
- 如果前端需要处理 ID，建议转为字符串传输

```java
// 后端返回时转为字符串
@JsonSerialize(using = ToStringSerializer.class)
private Long id;
```

## 迁移指南

### 从 AUTO_INCREMENT 迁移到雪花算法

1. **新表直接使用雪花算法**
2. **旧表逐步迁移**：
   - 保留旧的 `id` 字段（AUTO_INCREMENT）
   - 新增 `snowflake_id` 字段（BIGINT）
   - 新数据使用雪花算法填充 `snowflake_id`
   - 逐步迁移业务逻辑使用 `snowflake_id`
   - 最后删除旧的 `id` 字段

## 常见问题

### Q: 为什么不用 UUID？

A:

- UUID 是 128 位，占用空间大
- UUID 无序，不利于数据库索引性能
- 雪花算法生成的 ID 有序且包含时间信息

### Q: 雪花算法的 ID 会用完吗？

A:

- 41 位时间戳可用约 69 年（从起始时间 2024-01-01 算起）
- 12 位序列号，每毫秒可生成 4096 个 ID
- 理论上每秒可生成 409.6 万个 ID，足够使用

### Q: 如何保证分布式环境下的唯一性？

A:

- 通过 `workerId` 和 `datacenterId` 区分不同节点
- 10 位机器 ID 支持 1024 个节点
- 只要确保每个节点的机器 ID 唯一即可

## 总结

雪花算法 ID 生成器是分布式系统中生成唯一 ID 的最佳实践之一。在 NovelOS 项目中，所有需要生成 ID 的地方都应该使用这个工具类，而不是依赖数据库的 AUTO_INCREMENT。
