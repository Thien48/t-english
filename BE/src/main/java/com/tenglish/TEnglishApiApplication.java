package com.tenglish;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class TEnglishApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(TEnglishApiApplication.class, args);
	}

}
