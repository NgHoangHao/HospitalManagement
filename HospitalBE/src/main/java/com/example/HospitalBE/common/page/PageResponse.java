package com.example.HospitalBE.common.page;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.Page;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PageResponse<T> {
    private List<T> data;
    private int page;
    private int size;
    private long totalElements;
    private int totalPages;
    @JsonProperty("isLast")
    private boolean last;
    private Long totalRecords;

    public static <T> PageResponse<T> from(Page<?> page, List<T> data) {
        return PageResponse.<T>builder()
                .data(data)
                .page(page.getNumber() + 1)
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }

    public static <T> PageResponse<T> from(Page<?> page, List<T> data, long totalRecords) {
        PageResponse<T> response = from(page, data);
        response.setTotalRecords(totalRecords);
        return response;
    }
}
