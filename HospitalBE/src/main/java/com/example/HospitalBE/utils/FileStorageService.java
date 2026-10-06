package com.example.HospitalBE.utils;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path rootPath;

    public FileStorageService() {
        this.rootPath = Paths.get("/uploads").toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.rootPath);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory!");
        }
    }

    public String saveFile(MultipartFile file) {
        try {
            if (file.isEmpty()) {
                throw new RuntimeException("Failed to store empty file.");
            }
            String originalFileName = file.getOriginalFilename();
            String fileExtension = "";
            if (originalFileName != null && originalFileName.contains(".")) {
                fileExtension = originalFileName.substring(originalFileName.lastIndexOf("."));
            }
            String newFileName = UUID.randomUUID().toString() + fileExtension;
            
            Path targetLocation = this.rootPath.resolve(newFileName);
            Files.copy(file.getInputStream(), targetLocation);
            
            return "/uploads/" + newFileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file.", e);
        }
    }

    public void deleteFile(String fileUrl) {
        try {
            if (fileUrl != null && fileUrl.startsWith("/uploads/")) {
                String fileName = fileUrl.substring("/uploads/".length());
                Path filePath = this.rootPath.resolve(fileName).normalize();
                Files.deleteIfExists(filePath);
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to delete file.", e);
        }
    }

    public String saveFileFromUrl(String fileUrl) {
        try {
            String downloadUrl = fileUrl;
            if (fileUrl.contains("drive.google.com")) {
                String fileId = extractGoogleDriveId(fileUrl);
                if (fileId != null) {
                    downloadUrl = "https://drive.google.com/uc?export=download&id=" + fileId;
                }
            }
            
            java.net.URL url = new java.net.URL(downloadUrl);
            java.net.HttpURLConnection connection = (java.net.HttpURLConnection) url.openConnection();
            connection.setRequestMethod("GET");
            connection.setDoInput(true);
            // Handle redirects for Google Drive if needed, but 'uc' usually works directly or redirects automatically
            connection.setInstanceFollowRedirects(true);
            
            String newFileName = UUID.randomUUID().toString() + ".jpg"; 
            Path targetLocation = this.rootPath.resolve(newFileName);
            
            try (java.io.InputStream in = connection.getInputStream()) {
                Files.copy(in, targetLocation, java.nio.file.StandardCopyOption.REPLACE_EXISTING);
            }
            return "/uploads/" + newFileName;
        } catch (Exception e) {
            throw new RuntimeException("Failed to download and store file from url: " + fileUrl, e);
        }
    }
    
    private String extractGoogleDriveId(String url) {
        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile("/d/([a-zA-Z0-9_-]+)");
        java.util.regex.Matcher matcher = pattern.matcher(url);
        if (matcher.find()) {
            return matcher.group(1);
        }
        
        pattern = java.util.regex.Pattern.compile("id=([a-zA-Z0-9_-]+)");
        matcher = pattern.matcher(url);
        if (matcher.find()) {
            return matcher.group(1);
        }
        return null;
    }
}
