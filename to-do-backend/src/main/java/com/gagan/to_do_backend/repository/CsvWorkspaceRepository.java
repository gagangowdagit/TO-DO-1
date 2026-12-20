package com.gagan.to_do_backend.repository;

import com.gagan.to_do_backend.model.Section;
import com.gagan.to_do_backend.model.Todo;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.charset.StandardCharsets;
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
public class CsvWorkspaceRepository {

    private static final List<String> HEADER = List.of(
        "recordType", "id", "name", "sectionId", "subject", "description", "status",
        "attachmentId", "localFileName"
    );

    private final Path csvPath;
    private final Map<String, Section> sections = new LinkedHashMap<>();
    private final Map<String, Todo> todos = new LinkedHashMap<>();

    @Autowired
    public CsvWorkspaceRepository(@Value("${todo.csv-path:./data/todos.csv}") String csvPath) {
        this(Path.of(csvPath));
    }

    CsvWorkspaceRepository(Path csvPath) {
        this.csvPath = csvPath.toAbsolutePath().normalize();
        load();
    }

    public synchronized List<Section> findAllSections() {
        return new ArrayList<>(sections.values());
    }

    public synchronized Optional<Section> findSectionById(String id) {
        return Optional.ofNullable(sections.get(id));
    }

    public synchronized Section saveSection(String name) {
        Section section = new Section(UUID.randomUUID().toString(), name);
        sections.put(section.getId(), section);
        try {
            persist();
        } catch (RuntimeException exception) {
            sections.remove(section.getId());
            throw exception;
        }
        return section;
    }

    public synchronized Section renameSection(String id, String name) {
        Section existing = sections.get(id);
        if (existing == null) {
            throw new IllegalArgumentException("Section does not exist");
        }

        Section renamed = new Section(id, name);
        sections.put(id, renamed);
        try {
            persist();
        } catch (RuntimeException exception) {
            sections.put(id, existing);
            throw exception;
        }
        return renamed;
    }

    public synchronized void deleteSection(String id) {
        if (todos.values().stream().anyMatch(todo -> id.equals(todo.getSectionId()))) {
            throw new IllegalStateException("Cannot delete a section that contains todos");
        }
        Section deletedSection = sections.remove(id);
        if (deletedSection == null) {
            return;
        }
        try {
            persist();
        } catch (RuntimeException exception) {
            sections.put(id, deletedSection);
            throw exception;
        }
    }

    public synchronized List<Todo> findAllTodos() {
        return new ArrayList<>(todos.values());
    }

    public synchronized Optional<Todo> findTodoById(String id) {
        return Optional.ofNullable(todos.get(id));
    }

    public synchronized Todo saveTodo(Todo todo) {
        if (!sections.containsKey(todo.getSectionId())) {
            throw new IllegalArgumentException("Todo section does not exist");
        }
        if (todo.getId() == null || todo.getId().isBlank()) {
            todo.setId(UUID.randomUUID().toString());
        }

        Todo previousTodo = todos.put(todo.getId(), todo);
        try {
            persist();
        } catch (RuntimeException exception) {
            if (previousTodo == null) {
                todos.remove(todo.getId());
            } else {
                todos.put(todo.getId(), previousTodo);
            }
            throw exception;
        }
        return todo;
    }

    public synchronized void deleteTodo(String id) {
        Todo deletedTodo = todos.remove(id);
        if (deletedTodo == null) {
            return;
        }
        try {
            persist();
        } catch (RuntimeException exception) {
            todos.put(id, deletedTodo);
            throw exception;
        }
    }

    private void load() {
        try {
            if (!Files.exists(csvPath)) {
                addDefaultSections();
                persist();
                return;
            }

            List<List<String>> records = parseCsv(Files.readString(csvPath, StandardCharsets.UTF_8));
            if (records.isEmpty() || !records.get(0).equals(HEADER)) {
                throw new IllegalStateException("Todo CSV has an invalid or missing header: " + csvPath);
            }

            Map<String, Section> loadedSections = new LinkedHashMap<>();
            Map<String, Todo> loadedTodos = new LinkedHashMap<>();
            for (int index = 1; index < records.size(); index++) {
                List<String> row = records.get(index);
                if (row.size() != HEADER.size()) {
                    throw new IllegalStateException("Invalid todo CSV row " + (index + 1) + ": " + csvPath);
                }

                switch (row.get(0)) {
                    case "SECTION" -> loadedSections.put(row.get(1), new Section(row.get(1), row.get(2)));
                    case "TODO" -> {
                        Todo todo = new Todo(
                            row.get(1), row.get(3), row.get(4), row.get(5), row.get(6),
                            emptyToNull(row.get(7)), emptyToNull(row.get(8))
                        );
                        loadedTodos.put(todo.getId(), todo);
                    }
                    default -> throw new IllegalStateException(
                        "Unknown todo CSV record type on row " + (index + 1) + ": " + csvPath
                    );
                }
            }

            if (loadedSections.isEmpty()) {
                addDefaultSections();
            } else {
                sections.putAll(loadedSections);
            }
            for (Todo todo : loadedTodos.values()) {
                if (!sections.containsKey(todo.getSectionId())) {
                    throw new IllegalStateException("Todo references a missing section: " + todo.getId());
                }
            }
            todos.putAll(loadedTodos);
            if (loadedSections.isEmpty()) {
                persist();
            }
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not read todo CSV: " + csvPath, exception);
        }
    }

    private void addDefaultSections() {
        sections.put("personal", new Section("personal", "Personal"));
        sections.put("professional", new Section("professional", "Professional"));
        sections.put("trading", new Section("trading", "Trading"));
    }

    private void persist() {
        Path parent = csvPath.getParent();
        Path temporaryFile = null;
        try {
            Files.createDirectories(parent);
            temporaryFile = Files.createTempFile(parent, "todos-", ".tmp");
            List<String> rows = new ArrayList<>();
            rows.add(encodeRow(HEADER));
            for (Section section : sections.values()) {
                rows.add(encodeRow(List.of(
                    "SECTION", section.getId(), section.getName(), "", "", "", "", "", ""
                )));
            }
            for (Todo todo : todos.values()) {
                rows.add(encodeRow(List.of(
                    "TODO", valueOrEmpty(todo.getId()), "", valueOrEmpty(todo.getSectionId()),
                    valueOrEmpty(todo.getSubject()), valueOrEmpty(todo.getDescription()),
                    valueOrEmpty(todo.getStatus()), valueOrEmpty(todo.getAttachmentId()),
                    valueOrEmpty(todo.getLocalFileName())
                )));
            }
            Files.writeString(temporaryFile, String.join("\n", rows) + "\n", StandardCharsets.UTF_8);
            try {
                Files.move(temporaryFile, csvPath, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
            } catch (AtomicMoveNotSupportedException exception) {
                Files.move(temporaryFile, csvPath, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException exception) {
            throw new UncheckedIOException("Could not write todo CSV: " + csvPath, exception);
        } finally {
            if (temporaryFile != null) {
                try {
                    Files.deleteIfExists(temporaryFile);
                } catch (IOException exception) {
                    throw new UncheckedIOException("Could not clean up temporary todo CSV: " + temporaryFile, exception);
                }
            }
        }
    }

    private static String valueOrEmpty(String value) {
        return value == null ? "" : value;
    }

    private static String emptyToNull(String value) {
        return value.isEmpty() ? null : value;
    }

    private static String encodeRow(List<String> fields) {
        List<String> encodedFields = new ArrayList<>(fields.size());
        for (String field : fields) {
            String value = valueOrEmpty(field);
            if (value.contains(",") || value.contains("\"") || value.contains("\n") || value.contains("\r")) {
                encodedFields.add("\"" + value.replace("\"", "\"\"") + "\"");
            } else {
                encodedFields.add(value);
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
            throw new IllegalStateException("Todo CSV contains an unterminated quoted field");
        }
        if (field.length() > 0 || !record.isEmpty()) {
            record.add(field.toString());
            records.add(record);
        }
        return records;
    }
}
