package com.gagan.to_do_backend.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.gagan.to_do_backend.model.Section;
import com.gagan.to_do_backend.model.Todo;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class CsvWorkspaceRepositoryTests {

    @TempDir
    Path temporaryDirectory;

    @Test
    void persistsSectionsAndTodosAcrossRepositoryInstances() {
        Path csvPath = temporaryDirectory.resolve("todos.csv");
        CsvWorkspaceRepository firstRepository = new CsvWorkspaceRepository(csvPath);
        Section section = firstRepository.saveSection("Client work");
        Todo todo = firstRepository.saveTodo(new Todo(
            null, section.getId(), "Review, \"phase one\"", "First line\nSecond line",
            "in-progress", null, null
        ));

        CsvWorkspaceRepository reloadedRepository = new CsvWorkspaceRepository(csvPath);

        assertTrue(reloadedRepository.findAllSections().contains(section));
        assertEquals(todo, reloadedRepository.findTodoById(todo.getId()).orElseThrow());
    }
}
