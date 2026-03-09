package com.chatbot.controller;

import com.chatbot.model.ChatModels.ChatRequest;
import com.chatbot.model.ChatModels.ChatResponse;
import com.chatbot.service.ChatService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    /**
     * POST /api/chat
     * Main chat endpoint — send a message, get a reply.
     *
     * Body: { "message": "Hello!", "sessionId": "abc123", "history": [] }
     */
    @PostMapping
    public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request) {
        try {
            // Auto-generate sessionId if not provided
            String sessionId = (request.getSessionId() != null && !request.getSessionId().isBlank())
                    ? request.getSessionId()
                    : UUID.randomUUID().toString();

            String reply = chatService.chat(sessionId, request.getMessage(), request.getHistory());
            return ResponseEntity.ok(ChatResponse.ok(reply, sessionId));

        } catch (Exception e) {
            log.error("Chat error: {}", e.getMessage(), e);
            return ResponseEntity.internalServerError()
                    .body(ChatResponse.error("Something went wrong: " + e.getMessage()));
        }
    }

    /**
     * DELETE /api/chat/{sessionId}
     * Clear conversation history for a session.
     */
    @DeleteMapping("/{sessionId}")
    public ResponseEntity<Void> clearSession(@PathVariable String sessionId) {
        chatService.clearSession(sessionId);
        return ResponseEntity.ok().build();
    }

    /**
     * GET /api/chat/health
     * Simple health check.
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Chatbot is running!");
    }
}
