package com.gagan.to_do_backend.repository;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.gagan.to_do_backend.model.Section;
import com.gagan.to_do_backend.model.Todo;
import com.gagan.to_do_backend.model.ImportantLink;
import com.gagan.to_do_backend.service.ImportantLinkService;
import com.gagan.to_do_backend.service.LocalAttachmentStorage;
import com.gagan.to_do_backend.service.TodoService;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.web.server.ResponseStatusException;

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
        TodoService service = new TodoService(
            repository,
            new CsvLinkRepository(temporaryDirectory.resolve("links.csv")),
            attachmentStorage
        );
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

    @Test
    void renamesSectionsAndOnlyDeletesThemWhenEmpty() {
        CsvWorkspaceRepository repository = new CsvWorkspaceRepository(
            temporaryDirectory.resolve("sections.csv")
        );
        TodoService service = new TodoService(
            repository,
            new CsvLinkRepository(temporaryDirectory.resolve("section-links.csv")),
            new LocalAttachmentStorage(temporaryDirectory.resolve("section-attachments").toString())
        );
        Section section = repository.findAllSections().get(0);

        Section renamed = service.renameSection(section.getId(), "Home");
        assertEquals("Home", renamed.getName());

        service.createTodo(
            new Todo(null, renamed.getId(), "Keep this task", "", "pending", null, null),
            null
        );
        ResponseStatusException populatedDelete = assertThrows(
            ResponseStatusException.class,
            () -> service.deleteSection(renamed.getId())
        );
        assertEquals(409, populatedDelete.getStatusCode().value());
        assertEquals(renamed, repository.findSectionById(renamed.getId()).orElseThrow());
    }

    @Test
    void deletesAnEmptySection() {
        CsvWorkspaceRepository repository = new CsvWorkspaceRepository(
            temporaryDirectory.resolve("empty-sections.csv")
        );
        TodoService service = new TodoService(
            repository,
            new CsvLinkRepository(temporaryDirectory.resolve("empty-links.csv")),
            new LocalAttachmentStorage(temporaryDirectory.resolve("empty-attachments").toString())
        );
        Section section = repository.findAllSections().get(0);

        service.deleteSection(section.getId());

        assertFalse(
            repository.findAllSections().stream().anyMatch(candidate -> candidate.getId().equals(section.getId()))
        );
    }

    @Test
    void doesNotDeleteASectionThatContainsImportantLinks() {
        CsvWorkspaceRepository workspace = new CsvWorkspaceRepository(
            temporaryDirectory.resolve("linked-workspace.csv")
        );
        CsvLinkRepository links = new CsvLinkRepository(temporaryDirectory.resolve("linked-links.csv"));
        TodoService todoService = new TodoService(
            workspace,
            links,
            new LocalAttachmentStorage(temporaryDirectory.resolve("linked-attachments").toString())
        );
        Section section = workspace.findAllSections().get(0);
        new ImportantLinkService(links, workspace).create(new ImportantLink(
            null, section.getId(), "Keep this link", "https://example.com"
        ));

        ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> todoService.deleteSection(section.getId())
        );

        assertEquals(409, exception.getStatusCode().value());
        assertEquals(section, workspace.findSectionById(section.getId()).orElseThrow());
    }
}
