package com.gagan.to_do_backend.service;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

class LocalAttachmentStorageTests {

    @TempDir
    Path temporaryDirectory;

    @Test
    void storesAttachmentBytesAndUsesOnlyTheOriginalFileName() throws IOException {
        LocalAttachmentStorage storage = new LocalAttachmentStorage(
            temporaryDirectory.resolve("attachments").toString()
        );
        MockMultipartFile file = new MockMultipartFile(
            "file", "..\\private\\notes.txt", "text/plain", "todo attachment".getBytes()
        );

        LocalAttachmentStorage.StoredAttachment stored = storage.store(file);

        assertEquals("notes.txt", stored.fileName());
        try (InputStream storedBytes = storage.load(stored.id()).getInputStream()) {
            assertArrayEquals("todo attachment".getBytes(), storedBytes.readAllBytes());
        }
        storage.delete(stored.id());
    }
}
