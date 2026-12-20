package com.gagan.to_do_backend.service;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class LocalAttachmentStorage {

    private final Path attachmentsDirectory;

    public LocalAttachmentStorage(
        @Value("${todo.attachments-path:./data/attachments}") String attachmentsPath
    ) {
        attachmentsDirectory = Path.of(attachmentsPath).toAbsolutePath().normalize();
        try {
            Files.createDirectories(attachmentsDirectory);
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not create attachment directory", exception);
        }
    }

    public StoredAttachment store(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        String fileName = safeFileName(file.getOriginalFilename());
        String id = UUID.randomUUID().toString();
        Path destination = attachmentsDirectory.resolve(id);
        try (InputStream input = file.getInputStream()) {
            Files.copy(input, destination);
            return new StoredAttachment(id, fileName);
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not save attachment: " + fileName, exception);
        }
    }

    public Resource load(String id) {
        Path path = pathFor(id);
        if (!Files.isRegularFile(path)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Attachment not found");
        }
        return new FileSystemResource(path);
    }

    public void delete(String id) {
        try {
            Files.deleteIfExists(pathFor(id));
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not delete attachment: " + id, exception);
        }
    }

    private Path pathFor(String id) {
        try {
            UUID.fromString(id);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Attachment not found");
        }
        return attachmentsDirectory.resolve(id).normalize();
    }

    private static String safeFileName(String originalFileName) {
        String fileName = originalFileName == null ? "" : originalFileName.replace('\\', '/');
        int lastSlash = fileName.lastIndexOf('/');
        if (lastSlash >= 0) {
            fileName = fileName.substring(lastSlash + 1);
        }
        if (fileName.isBlank() || fileName.equals(".") || fileName.equals("..")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A valid attachment filename is required");
        }
        return fileName;
    }

    public record StoredAttachment(String id, String fileName) {
    }
}
