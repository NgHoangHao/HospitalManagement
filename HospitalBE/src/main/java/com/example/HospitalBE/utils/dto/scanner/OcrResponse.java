package com.example.HospitalBE.utils.dto.scanner;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class OcrResponse {
    private int status;
    private boolean success;
    private String filename;
    private OcrData data;

    @Data
    public static class OcrData {
        @JsonProperty("place_of_residence")
        private Field placeOfResidence;
        
        private Field birth;
        
        private Field name;
        
        private Field id;
        
        private Field sex;
    }

    @Data
    public static class Field {
        private String label;
        private String value;
    }
}
