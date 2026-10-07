package com.example.HospitalBE.utils;

import com.example.HospitalBE.utils.dto.OcrResponse;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.io.IOException;

@Service
public class OcrService {

    private final WebClient webClient;

    public OcrService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.baseUrl("http://localhost:8000").build();
    }

    public OcrResponse scanIdCard(MultipartFile file) throws IOException {

        String contentType = file.getContentType();

        if (contentType == null || !contentType.startsWith("image/")) {
            throw new RuntimeException("CCCD phải là file hình ảnh");
        }

        MultipartBodyBuilder builder = new MultipartBodyBuilder();

        ByteArrayResource resource = new ByteArrayResource(file.getBytes()) {
            @Override
            public String getFilename() {
                return file.getOriginalFilename() != null
                        ? file.getOriginalFilename()
                        : "id_card.jpg";
            }
        };

        // Content-Type của FILE phải là image/jpeg, image/png,...
        builder.part("file", resource)
                .contentType(MediaType.parseMediaType(contentType));

        return webClient.post()
                .uri("/api/v1/extract-cccd")
                // Content-Type của TOÀN BỘ request mới là multipart/form-data
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData(builder.build()))
                .retrieve()
                .onStatus(
                        status -> status.value() == 400,
                        response -> response.bodyToMono(String.class)
                                .map(body -> new RuntimeException(
                                        "OCR API trả 400: " + body
                                ))
                )
                .bodyToMono(OcrResponse.class)
                .block();
    }
}
