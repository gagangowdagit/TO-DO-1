package com.gagan.to_do_backend.controller;

import com.gagan.to_do_backend.model.Section;
import com.gagan.to_do_backend.model.SectionRequest;
import com.gagan.to_do_backend.model.Todo;
import com.gagan.to_do_backend.service.TodoService;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class TodoController {

    private final TodoService todoService;

    public TodoController(TodoService todoService) {
        this.todoService = todoService;
    }

    @GetMapping("/sections")
    public List<Section> getSections() {
        return todoService.getSections();
    }

    @PostMapping("/sections")
    public Section addSection(@RequestBody SectionRequest request) {
        return todoService.addSection(request.name());
    }

    @PutMapping("/sections/{id}")
    public Section renameSection(@PathVariable String id, @RequestBody SectionRequest request) {
        return todoService.renameSection(id, request.name());
    }

    @DeleteMapping("/sections/{id}")
    public void deleteSection(@PathVariable String id) {
        todoService.deleteSection(id);
    }

    @GetMapping("/todos")
    public List<Todo> getAllTodos() {
        return todoService.getAllTodos();
    }

    @PostMapping(value = "/todos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Todo createTodo(
        @RequestPart("todo") Todo todo,
        @RequestPart(value = "file", required = false) MultipartFile file
    ) {
        return todoService.createTodo(todo, file);
    }

    @PutMapping(value = "/todos/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Todo updateTodo(
        @PathVariable String id,
        @RequestPart("todo") Todo todo,
        @RequestPart(value = "file", required = false) MultipartFile file,
        @RequestPart(value = "removeAttachment", required = false) String removeAttachment
    ) {
        return todoService.updateTodo(id, todo, file, Boolean.parseBoolean(removeAttachment));
    }

    @DeleteMapping("/todos/{id}")
    public void deleteTodo(@PathVariable String id) {
        todoService.deleteTodo(id);
    }

    @GetMapping("/files/{id}")
    public ResponseEntity<Resource> downloadFile(@PathVariable String id) {
        TodoService.AttachmentDownload attachment = todoService.getAttachment(id);
        ContentDisposition disposition = ContentDisposition.attachment()
            .filename(attachment.fileName(), StandardCharsets.UTF_8)
            .build();
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
            .contentType(MediaType.APPLICATION_OCTET_STREAM)
            .body(attachment.resource());
    }
}
