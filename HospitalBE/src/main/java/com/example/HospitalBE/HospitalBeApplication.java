package com.example.HospitalBE;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication()
@EnableScheduling
public class HospitalBeApplication {

	public static void main(String[] args) {
		SpringApplication.run(HospitalBeApplication.class, args);
	}

}
