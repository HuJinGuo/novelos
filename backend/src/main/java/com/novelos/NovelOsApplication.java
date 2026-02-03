package com.novelos;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@MapperScan("com.novelos.mapper")
public class NovelOsApplication {

    public static void main(String[] args) {
        SpringApplication.run(NovelOsApplication.class, args);
    }
}
