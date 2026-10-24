package com.example.HospitalBE.config;

import com.example.HospitalBE.common.page.PageRequest;
import org.springframework.cache.interceptor.KeyGenerator;
import org.springframework.stereotype.Component;

import java.lang.reflect.Method;
import java.util.Map;
import java.util.TreeMap;

@Component("patientCacheKeyGenerator")
public class PatientCacheKeyGenerator implements KeyGenerator {

    @Override
    public Object generate(
            Object target,
            Method method,
            Object... params
    ) {
        PageRequest request = (PageRequest) params[0];

        Map<String, String> filters = request.getFilters() == null
                ? Map.of()
                : new TreeMap<>(request.getFilters());

        return "page=" + request.getPage()
                + "|size=" + request.getSize()
                + "|search=" + normalize(request.getSearch())
                + "|sort=" + request.getSortDirection()
                + "|filters=" + filters;
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim();
    }
}