---
description: "用 MyBatis 3.5.19 和 H2 跑通同一个 Mapper 的 XML 与注解查询，理解 namespace、参数绑定、动态 SQL、会话缓存与批处理的边界。"
title: MyBatis
date: 2024-07-22 16:59:11
updated: 2026-12-25 12:09:31
categories: [Web开发]
tags: ['Java', 'MyBatis', 'MySQL', '性能优化', '机器学习']
---

`@Select` 查得到书名，改用 XML 却报 `Invalid bound statement (not found)`，先查哪里？先看打包后的 XML 路径，再对照接口全名、方法名和语句 ID。两种写法共用一个 Mapper 时，还要确保没有为同一方法定义两次查询。

这篇笔记从一个内存书架开始。先[跑通示例](#运行示例)，再看[映射排查](#映射排查)、[参数与动态查询](#参数与动态查询)和[缓存与批处理](#缓存与批处理)。示例使用原生 MyBatis，不涉及 Spring 自动扫描。

## 运行示例

实测环境：Windows、Temurin JDK 25.0.5、`org.mybatis:mybatis:3.5.19`、`com.h2database:h2:2.3.232`。在空目录中创建 `lib` 和 `notes`，从 Maven Central 获取 [MyBatis](https://central.sonatype.com/artifact/org.mybatis/mybatis/3.5.19) 与 [H2](https://central.sonatype.com/artifact/com.h2database/h2/2.3.232) 的主 JAR 放入 `lib`。不需要安装数据库服务。

把下面的代码保存为 `notes/Demo.java`。`title` 用注解，`titles` 用 XML。两个方法故意取不同名字，便于核对执行路径。

```java
package notes;

import java.util.List;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.datasource.unpooled.UnpooledDataSource;
import org.apache.ibatis.mapping.Environment;
import org.apache.ibatis.session.*;
import org.apache.ibatis.transaction.jdbc.JdbcTransactionFactory;

interface BookMapper {
    @Select("select title from books where id = #{id}")
    String title(@Param("id") int id);

    List<String> titles(@Param("minId") Integer minId);
}

public class Demo {
    public static void main(String[] args) throws Exception {
        var source = new UnpooledDataSource();
        source.setDriver("org.h2.Driver");
        source.setUrl("jdbc:h2:mem:books");
        var env = new Environment("demo", new JdbcTransactionFactory(), source);
        var config = new Configuration(env);
        config.addMapper(BookMapper.class);
        var factory = new SqlSessionFactoryBuilder().build(config);

        try (var session = factory.openSession()) {
            try (var st = session.getConnection().createStatement()) {
                st.execute("create table books(id int primary key, title varchar(50))");
                st.executeUpdate("insert into books values(1, 'Java'), (2, 'SQL')");
            }
            var books = session.getMapper(BookMapper.class);
            var one = books.title(2);
            var all = books.titles(null);
            var tail = books.titles(2);
            if (!"SQL".equals(one) || books.title(9) != null
                    || !List.of("Java", "SQL").equals(all)
                    || !List.of("SQL").equals(tail)) {
                throw new AssertionError("unexpected mapping");
            }
            System.out.println(one + " | " + all + " | " + tail);
        }
    }
}
```

再保存 `notes/BookMapper.xml`。它与 `BookMapper.class` 在同一个包路径下，注册接口时 MyBatis 会尝试加载同名资源。不要给 `title` 再加一条 XML 映射。

```xml
<?xml version="1.0" encoding="UTF-8" ?>
<!DOCTYPE mapper PUBLIC "-//mybatis.org//DTD Mapper 3.0//EN"
  "https://mybatis.org/dtd/mybatis-3-mapper.dtd">
<mapper namespace="notes.BookMapper">
  <select id="titles" resultType="string">
    select title from books
    <where>
      <if test="minId != null">id &gt;= #{minId}</if>
    </where>
    order by id
  </select>
</mapper>
```

在包含 `notes` 和 `lib` 的目录中执行（Windows PowerShell）：

```powershell
javac -encoding UTF-8 -cp "lib/*" notes/Demo.java
java -cp ".;lib/*" notes.Demo
```

输出应为 `SQL | [Java, SQL] | [SQL]`。在 macOS 或 Linux 上，将第二条命令的类路径分隔符 `;` 改为 `:`。代码只使用一个会话的连接，最后一个连接关闭后该 H2 内存库即消失。这里验证的是查询映射，不是持久化写入、MySQL 方言或连接池配置。

## 映射排查

MyBatis 让开发者写 SQL，把参数与结果映射交给框架。`SqlSessionFactoryBuilder` 根据配置构建工厂；工厂创建会话；`getMapper` 返回与会话关联的接口代理。一次查询从代理找到映射语句，再经 JDBC 取得结果。使用 Hibernate 等 ORM 时，实体关系与变更跟踪也可能由框架管理；不能仅凭框架名称判断性能。

| 现象 | 应核对的内容 |
| --- | --- |
| 注解正常，XML 找不到语句 | 检查运行时类路径中的 `notes/BookMapper.xml`，不只看编辑器里的文件。Maven 项目通常放在 `src/main/resources/notes/` 下，注意文件名大小写。 |
| 文件已打包，仍然找不到语句 | 接口全名是 `notes.BookMapper`，方法名是 `titles`，对应的键应为 `notes.BookMapper.titles`。可打印 `config.hasStatement("notes.BookMapper.titles")` 确认。 |
| 注册时提示语句重复 | 搜索相同的 `namespace` 和 `id`，也检查注解。不同命名空间可以使用相同的局部 ID。 |
| 参数名找不到 | 核对 `@Param("minId")`、`test` 里的 `minId` 和 `#{minId}`，不要依赖编译器是否保留形参名。 |

**怎么复现第一行？** 编译完成后，把示例 XML 暂时移到类路径之外，重新启动程序。注解方法仍可用，第一次调用 `titles` 时会找不到 `notes.BookMapper.titles`。恢复 XML 后再运行即可，不用重新编译 Java。

Java 允许方法重载，但 [3.5.19 的 MapperMethod](https://github.com/mybatis/mybatis-3/blob/mybatis-3.5.19/src/main/java/org/apache/ibatis/binding/MapperMethod.java) 查找这个接口的语句时用的是接口全名和方法名，不用 Java 参数类型区分不同 SQL。与其记一套重载限制，不如命名为 `findById` 与 `findByTitle`。

## 参数与动态查询

`#{minId}` 不是把数字直接写入 SQL 字符串。默认的预处理语句会保留 `?` 占位符，由类型处理器通过 JDBC 绑定参数，参数序号从 1 开始。`${...}` 是文本替换，不能用来直接接收外部输入。若要支持几种排序方式，用 `<choose>` 在预先写好的列名和方向之间选择，不把列名当作值参数。

示例中的 `<where>` 只在内部条件生成了内容时添加 `WHERE`。`titles(null)` 查全部两条，`titles(2)` 则只保留第二条。`order by id` 让列表断言有稳定的顺序。对于更新或删除，不要把这里“没有条件就选全部”的约定直接照搬过去。

处理更复杂的结果时：

- `resultType="string"` 指每一行映射成字符串，方法返回的 `List` 是行的集合。单行对象查询没有命中可返回 `null`，多行命中则要处理结果数量不符的问题。
- 列名与属性名不一致时，可以用列别名或显式 `resultMap`。一个对象属性用 `association`，子项集合用 `collection`；只把 `selectOne` 改成 `selectList` 并不能描述对象间的关系。
- 嵌套查询会另外执行语句；联表后的嵌套结果映射则从同一个结果集组装对象。若逐行触发子查询，要检查实际 SQL 次数。延迟加载只改变触发时机，不保证总次数减少。
- 重复使用的列清单可用 `<sql>` 定义、`<include>` 引用。枚举默认按名称处理，若数据库保存业务编码，应明确转换规则并测试读写两端。

## 缓存与批处理

| 机制 | 边界 | 容易忽略的条件 |
| --- | --- | --- |
| 本地缓存 | 默认 `localCacheScope=SESSION` | 同一会话里相同查询可能复用结果。设置 `STATEMENT` 可限制跨语句复用；更新、提交、回滚或关闭会话会清理本地缓存。 |
| 二级缓存 | 映射命名空间 | 全局 `cacheEnabled` 允许使用已配置的缓存，不等于所有 Mapper 都有二级缓存。还要看 `<cache/>`、缓存引用、事务边界和语句配置。混用注解时要核对 `@CacheNamespaceRef`。 |
| `ExecutorType.REUSE` | 会话中的语句对象 | 复用预处理语句，不等于复用查询结果。默认 `SIMPLE` 不做这种复用。 |
| `ExecutorType.BATCH` | 成批执行写操作 | `flushStatements()` 会把批次交给驱动执行，不等于提交事务。批次之间插入查询可能触发提前刷新。主键回填要按数据库、驱动与映射逐项实测。 |

原生 `SqlSession` 不应在不同线程间共享。通常复用工厂，用完会话及时关闭。`RowBounds` 也不保证在数据库端自动加分页条件；如果使用分页插件，应核对实际发送的 SQL、稳定排序和数据库方言。

## 查阅顺序

先看官方[入门与作用域](https://mybatis.org/mybatis-3/getting-started.html)，再按问题查 [XML 映射](https://mybatis.org/mybatis-3/sqlmap-xml.html)、[动态 SQL](https://mybatis.org/mybatis-3/dynamic-sql.html)、[配置项](https://mybatis.org/mybatis-3/configuration.html)和 [Java API](https://mybatis.org/mybatis-3/java-api.html)。原笔记的面试题线索来自 [JavaGuide](https://javaguide.cn/system-design/framework/mybatis/mybatis-interview.html)。上面的可运行示例没有测量缓存收益、批量主键或分页性能。

站内延伸：[MySQL 知识总结](/2024/09/25/MySQL知识总结/) · [Spring 知识总结](/2024/09/25/Spring知识总结/)。
