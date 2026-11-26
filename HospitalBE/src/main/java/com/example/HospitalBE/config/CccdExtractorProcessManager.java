package com.example.HospitalBE.config;

import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.concurrent.TimeUnit;

@Slf4j
@Component
public class CccdExtractorProcessManager {

    @Value("${cccd.extractor.enabled:true}")
    private boolean enabled;

    @Value("${cccd.extractor.dir:E:/CCCD_Extractor-main/CCCD_Extractor-main}")
    private String projectDir;

    @Value("${cccd.extractor.host:127.0.0.1}")
    private String host;

    @Value("${cccd.extractor.port:8000}")
    private int port;

    private Process pythonProcess;

    @EventListener(ApplicationReadyEvent.class)
    public void startPythonServer() {
        if (!enabled) {
            log.info("CCCD Extractor auto-start is disabled.");
            return;
        }

        if (isPortInUse(host, port)) {
            log.info("CCCD Extractor service is already running on {}:{}", host, port);
            return;
        }

        Path workingDir = Paths.get(projectDir);
        if (!Files.isDirectory(workingDir)) {
            log.warn("CCCD Extractor directory not found at {}. Skipping auto-start.", workingDir.toAbsolutePath());
            return;
        }

        String pythonExecutable = resolvePythonExecutable(workingDir);
        log.info("Starting CCCD Extractor Python service from {} using {} on {}:{}...",
                workingDir.toAbsolutePath(), pythonExecutable, host, port);

        try {
            ProcessBuilder processBuilder = new ProcessBuilder(
                    pythonExecutable,
                    "-m", "uvicorn",
                    "app:app",
                    "--host", host,
                    "--port", String.valueOf(port)
            );
            processBuilder.directory(workingDir.toFile());
            processBuilder.redirectErrorStream(true);
            processBuilder.environment().put("PYTHONIOENCODING", "utf-8");
            processBuilder.environment().put("PYTHONUTF8", "1");

            this.pythonProcess = processBuilder.start();

            Thread logReaderThread = new Thread(() -> streamProcessOutput(this.pythonProcess), "cccd-extractor-log");
            logReaderThread.setDaemon(true);
            logReaderThread.start();

            log.info("CCCD Extractor Python process started with PID={}", this.pythonProcess.pid());
        } catch (IOException e) {
            log.error("Failed to start CCCD Extractor Python service: {}", e.getMessage(), e);
        }
    }

    @PreDestroy
    public void stopPythonServer() {
        if (this.pythonProcess != null && this.pythonProcess.isAlive()) {
            log.info("Stopping CCCD Extractor Python process (PID={})...", this.pythonProcess.pid());
            this.pythonProcess.descendants().forEach(ProcessHandle::destroy);
            this.pythonProcess.destroy();
            try {
                if (!this.pythonProcess.waitFor(5, TimeUnit.SECONDS)) {
                    this.pythonProcess.descendants().forEach(ProcessHandle::destroyForcibly);
                    this.pythonProcess.destroyForcibly();
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                this.pythonProcess.destroyForcibly();
            }
            log.info("CCCD Extractor Python process stopped.");
        }
    }

    private String resolvePythonExecutable(Path workingDir) {
        Path windowsVenvPython = workingDir.resolve(Paths.get("venv", "Scripts", "python.exe"));
        if (Files.isExecutable(windowsVenvPython)) {
            return windowsVenvPython.toAbsolutePath().toString();
        }
        Path unixVenvPython = workingDir.resolve(Paths.get("venv", "bin", "python"));
        if (Files.isExecutable(unixVenvPython)) {
            return unixVenvPython.toAbsolutePath().toString();
        }
        return "python";
    }

    private boolean isPortInUse(String checkHost, int checkPort) {
        String targetHost = "0.0.0.0".equals(checkHost) ? "127.0.0.1" : checkHost;
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(targetHost, checkPort), 1000);
            return true;
        } catch (IOException e) {
            return false;
        }
    }

    private void streamProcessOutput(Process process) {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(process.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                log.info("[CCCD-OCR] {}", line);
            }
        } catch (IOException e) {
            if (process.isAlive()) {
                log.warn("Error reading CCCD Extractor process output: {}", e.getMessage());
            }
        }
    }
}

