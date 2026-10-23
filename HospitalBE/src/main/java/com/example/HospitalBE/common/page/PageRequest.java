package com.example.HospitalBE.common.page;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.HashMap;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PageRequest {

    @Builder.Default
    private int page = 1;

    @Builder.Default
    private int size = 10;

    private String search;

    @Builder.Default
    private String sortDirection = "DESC";

    @Builder.Default
    private Map<String, String> filter = new HashMap<>();

    @JsonIgnore
    public String getStatus() {
        if (filter != null) {
            String status = filter.get("status");
            if (status != null && !status.isBlank()) {
                return status;
            }
        }
        return null;
    }

    @JsonIgnore
    public Map<String, String> getFilters() {
        return filter;
    }

    @JsonIgnore
    public void setFilters(Map<String, String> filters) {
        this.filter = filters;
    }

    public int getPage() {
        return Math.max(page - 1, 0);
    }

    public int getSize() {
        return Math.max(1, Math.min(size, 100));
    }

    public String getSortDirection() {
        return "ASC".equalsIgnoreCase(sortDirection) ? "ASC" : "DESC";
    }
}