package com.gagan.to_do_backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
	"todo.csv-path=target/test-data.csv",
	"important-links.csv-path=target/test-links.csv",
	"todo.attachments-path=target/test-attachments"
})
class ToDoBackendApplicationTests {

	@Test
	void contextLoads() {
	}

}
