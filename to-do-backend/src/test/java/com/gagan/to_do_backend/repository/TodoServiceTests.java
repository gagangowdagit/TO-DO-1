package com.gagan.to_do_backend.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.gagan.to_do_backend.model.Section;
import com.gagan.to_do_backend.model.Todo;
import com.gagan.to_do_backend.service.LocalAttachmentStorage;
import com.gagan.to_do_backend.service.TodoService;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class TodoServiceTests {

    @TempDir
    Path temporaryDirectory;

    @Test
    void createsHoldTodosAndPersistsEdits() {
        CsvWorkspaceRepository repository = new CsvWorkspaceRepository(
            temporaryDirectory.resolve("todos.csv")
        );
        LocalAttachmentStorage attachmentStorage = new LocalAttachmentStorage(
            temporaryDirectory.resolve("attachments").toString()
        );
        TodoService service = new TodoService(repository, attachmentStorage);
        Section section = repository.findAllSections().get(0);

        Todo created = service.createTodo(
            new Todo(null, section.getId(), "Waiting on review", "Needs approval", "on-hold", null, null),
            null
        );

        Todo updated = service.updateTodo(
            created.getId(),
            new Todo(created.getId(), section.getId(), "Review received", "Ready to continue", "in-progress", null, null),
            null,
            false
        );

        assertEquals("on-hold", created.getStatus());
        assertEquals("Review received", updated.getSubject());
        assertEquals("Ready to continue", updated.getDescription());
        assertEquals("in-progress", updated.getStatus());
    }
}
