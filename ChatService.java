package com.chatbot.service;

import com.chatbot.model.ChatModels.MessageHistory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatClient chatClient;

    @Value("${chatbot.system-prompt}")
    private String systemPrompt;

    @Value("${chatbot.max-history:20}")
    private int maxHistory;

    // In-memory session store (swap for Redis in production)
    private final Map<String, List<Message>> sessionHistory = new ConcurrentHashMap<>();

    /**
     * Send a message and get a reply, maintaining conversation history per session.
     */
    public String chat(String sessionId, String userMessage, List<MessageHistory> clientHistory) {
        // Build message list for this session
        List<Message> messages = new ArrayList<>();
        messages.add(new SystemMessage(systemPrompt));

        // Use server-side history if available, otherwise use client-provided history
        List<Message> history = sessionHistory.computeIfAbsent(sessionId, k -> new ArrayList<>());

        if (!history.isEmpty()) {
            messages.addAll(history);
        } else if (clientHistory != null) {
            clientHistory.forEach(h -> {
                if ("user".equals(h.getRole())) messages.add(new UserMessage(h.getContent()));
                else messages.add(new AssistantMessage(h.getContent()));
            });
        }

        // Add current user message
        messages.add(new UserMessage(userMessage));

        // Call the AI
        log.info("Session [{}] | Sending {} messages to AI", sessionId, messages.size());
        String reply = chatClient.prompt(new Prompt(messages))
                .call()
                .content();

        // Update session history
        history.add(new UserMessage(userMessage));
        history.add(new AssistantMessage(reply));

        // Trim history to avoid token overflow
        if (history.size() > maxHistory * 2) {
            history.subList(0, 2).clear();
        }

        return reply;
    }

    /** Clear a session's history */
    public void clearSession(String sessionId) {
        sessionHistory.remove(sessionId);
        log.info("Cleared session: {}", sessionId);
    }
}
