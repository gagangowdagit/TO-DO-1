package com.gagan.to_do_backend.repository;

import com.gagan.to_do_backend.model.ImportantLink;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;

@Repository
public class CsvLinkRepository {

    private static final List<String> HEADER = List.of("id", "sectionId", "title", "url");

    private final Path csvPath;
    private final Map<String, ImportantLink> links = new LinkedHashMap<>();

    @Autowired
    public CsvLinkRepository(@Value("${important-links.csv-path:./data/links.csv}") String csvPath) {
        this(Path.of(csvPath));
    }

    CsvLinkRepository(Path csvPath) {
        this.csvPath = csvPath.toAbsolutePath().normalize();
        load();
    }

    public synchronized List<ImportantLink> findAll() {
        return new ArrayList<>(links.values());
    }

    public synchronized Optional<ImportantLink> findById(String id) {
        return Optional.ofNullable(links.get(id));
    }

    public synchronized boolean existsBySectionId(String sectionId) {
        return links.values().stream().anyMatch(link -> sectionId.equals(link.getSectionId()));
    }

    public synchronized ImportantLink create(ImportantLink link) {
        link.setId(UUID.randomUUID().toString());
        links.put(link.getId(), link);
        persistOrRollback(link.getId(), null);
        return link;
    }

    public synchronized ImportantLink update(ImportantLink link) {
        ImportantLink previous = links.put(link.getId(), link);
        persistOrRollback(link.getId(), previous);
        return link;
    }

    public synchronized void delete(String id) {
        ImportantLink deleted = links.remove(id);
        if (deleted == null) return;
        try {
            persist();
        } catch (RuntimeException exception) {
            links.put(id, deleted);
            throw exception;
        }
    }

    private void load() {
        try {
            if (!Files.exists(csvPath)) {
                persist();
                return;
            }

            List<List<String>> records = parseCsv(Files.readString(csvPath, StandardCharsets.UTF_8));
            if (records.isEmpty() || !records.get(0).equals(HEADER)) {
                throw new IllegalStateException("Important links CSV has an invalid or missing header: " + csvPath);
            }

            for (int index = 1; index < records.size(); index++) {
                List<String> row = records.get(index);
                if (row.size() != HEADER.size()) {
                    throw new IllegalStateException(
                        "Invalid important links CSV row " + (index + 1) + ": " + csvPath
                    );
                }
                ImportantLink link = new ImportantLink(row.get(0), row.get(1), row.get(2), row.get(3));
                links.put(link.getId(), link);
            }
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not read important links CSV: " + csvPath, exception);
        }
    }

    private void persistOrRollback(String id, ImportantLink previous) {
        try {
            persist();
        } catch (RuntimeException exception) {
            if (previous == null) {
                links.remove(id);
            } else {
                links.put(id, previous);
            }
            throw exception;
        }
    }

    private void persist() {
        Path parent = csvPath.getParent();
        Path temporaryFile = null;
        try {
            Files.createDirectories(parent);
            temporaryFile = Files.createTempFile(parent, "links-", ".tmp");
            List<String> rows = new ArrayList<>();
            rows.add(encodeRow(HEADER));
            for (ImportantLink link : links.values()) {
                rows.add(encodeRow(List.of(link.getId(), link.getSectionId(), link.getTitle(), link.getUrl())));
            }
            Files.writeString(temporaryFile, String.join("\n", rows) + "\n", StandardCharsets.UTF_8);
            try {
                Files.move(temporaryFile, csvPath, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
            } catch (AtomicMoveNotSupportedException exception) {
                Files.move(temporaryFile, csvPath, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not write important links CSV: " + csvPath, exception);
        } finally {
            if (temporaryFile != null) {
                try {
                    Files.deleteIfExists(temporaryFile);
                } catch (IOException exception) {
                    throw new UncheckedIOException(
                        "Could not clean up temporary important links CSV: " + temporaryFile, exception
                    );
                }
            }
        }
    }

    private static String encodeRow(List<String> fields) {
        List<String> encodedFields = new ArrayList<>(fields.size());
        for (String field : fields) {
            if (field.contains(",") || field.contains("\"") || field.contains("\n") || field.contains("\r")) {
                encodedFields.add("\"" + field.replace("\"", "\"\"") + "\"");
            } else {
                encodedFields.add(field);
            }
        }
        return String.join(",", encodedFields);
    }

    private static List<List<String>> parseCsv(String csv) {
        List<List<String>> records = new ArrayList<>();
        List<String> record = new ArrayList<>();
        StringBuilder field = new StringBuilder();
        boolean quoted = false;

        for (int index = 0; index < csv.length(); index++) {
            char character = csv.charAt(index);
            if (quoted) {
                if (character == '"' && index + 1 < csv.length() && csv.charAt(index + 1) == '"') {
                    field.append('"');
                    index++;
                } else if (character == '"') {
                    quoted = false;
                } else {
                    field.append(character);
                }
            } else if (character == '"' && field.isEmpty()) {
                quoted = true;
            } else if (character == ',') {
                record.add(field.toString());
                field.setLength(0);
            } else if (character == '\n' || character == '\r') {
                if (character == '\r' && index + 1 < csv.length() && csv.charAt(index + 1) == '\n') {
                    index++;
                }
                record.add(field.toString());
                field.setLength(0);
                if (!record.equals(List.of(""))) {
                    records.add(record);
                }
                record = new ArrayList<>();
            } else {
                field.append(character);
            }
        }

        if (quoted) {
            throw new IllegalStateException("Important links CSV contains an unterminated quoted field");
        }
        if (field.length() > 0 || !record.isEmpty()) {
            record.add(field.toString());
            records.add(record);
        }
        return records;
    }
}
