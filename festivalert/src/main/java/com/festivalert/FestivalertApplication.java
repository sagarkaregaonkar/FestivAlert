package com.festivalert;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling // Enables the background email scheduler
public class FestivalertApplication {

    public static void main(String[] args) {
        SpringApplication.run(FestivalertApplication.class, args);
    }
}