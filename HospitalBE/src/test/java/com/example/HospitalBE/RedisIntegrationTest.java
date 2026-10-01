package com.example.HospitalBE;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.core.StringRedisTemplate;

import java.util.concurrent.TimeUnit;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class RedisIntegrationTest {

    @Autowired
    private StringRedisTemplate stringRedisTemplate;

    @Test
    void testRedisConnectionAndOperations() throws InterruptedException {
        String key = "test:connection:key";
        String value = "test-value";

        // Test SET and GET
        stringRedisTemplate.opsForValue().set(key, value);
        String retrievedValue = stringRedisTemplate.opsForValue().get(key);
        assertEquals(value, retrievedValue, "Value retrieved from Redis should match the set value");

        // Test TTL (Expiration)
        stringRedisTemplate.opsForValue().set(key, value, 2, TimeUnit.SECONDS);
        assertNotNull(stringRedisTemplate.opsForValue().get(key));

        // Wait for expiration
        Thread.sleep(3000);
        assertNull(stringRedisTemplate.opsForValue().get(key), "Value should be expired and return null");
    }
}
