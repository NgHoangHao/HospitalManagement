package com.example.HospitalBE.utils;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JavaType;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.web.bind.WebDataBinder;

import java.beans.PropertyEditorSupport;
import java.util.ArrayList;
import java.util.List;

public final class WebDataBinderUtil {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    private WebDataBinderUtil() {
    }

    public static <T> void registerJsonListEditor(WebDataBinder binder, String fieldName, Class<T> elementType) {
        JavaType listType = OBJECT_MAPPER.getTypeFactory().constructCollectionType(List.class, elementType);

        binder.registerCustomEditor(elementType, new PropertyEditorSupport() {
            @Override
            public void setAsText(String text) throws IllegalArgumentException {
                if (text == null || text.isBlank()) {
                    setValue(null);
                    return;
                }
                try {
                    setValue(OBJECT_MAPPER.readValue(text.trim(), elementType));
                } catch (JsonProcessingException e) {
                    throw new IllegalArgumentException("Invalid JSON format for " + elementType.getSimpleName(), e);
                }
            }
        });

        binder.registerCustomEditor(List.class, fieldName, new PropertyEditorSupport() {
            @Override
            public void setAsText(String text) throws IllegalArgumentException {
                setValue(parseItemsFromText(text, elementType, listType));
            }

            @Override
            public void setValue(Object value) {
                if (value instanceof String[] strings) {
                    List<T> combined = new ArrayList<>();
                    for (String s : strings) {
                        combined.addAll(parseItemsFromText(s, elementType, listType));
                    }
                    super.setValue(combined);
                } else if (value instanceof String s) {
                    super.setValue(parseItemsFromText(s, elementType, listType));
                } else {
                    super.setValue(value);
                }
            }
        });
    }

    private static <T> List<T> parseItemsFromText(String text, Class<T> elementType, JavaType listType) {
        if (text == null || text.isBlank()) {
            return List.of();
        }
        String trimmed = text.trim();
        try {
            if (trimmed.startsWith("[")) {
                return OBJECT_MAPPER.readValue(trimmed, listType);
            }
            if (trimmed.startsWith("{")) {
                return OBJECT_MAPPER.readValue("[" + trimmed + "]", listType);
            }
            return List.of(OBJECT_MAPPER.readValue(trimmed, elementType));
        } catch (JsonProcessingException e) {
            throw new IllegalArgumentException("Invalid JSON format for items", e);
        }
    }
}

