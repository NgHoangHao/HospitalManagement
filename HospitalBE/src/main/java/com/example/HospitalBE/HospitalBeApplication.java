package com.example.HospitalBE;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication()
@EnableScheduling
public class HospitalBeApplication {

	public static void main(String[] args) {
		SpringApplication app = new SpringApplication(HospitalBeApplication.class);
		// Tracked, non-secret configuration (Flyway) lives in application-flyway.yml because
		// every application*.properties file is git-ignored in this repository.
		app.setAdditionalProfiles("flyway");
		app.run(args);
	}

}
