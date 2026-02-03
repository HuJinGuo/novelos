package com.novelos.service;

import com.novelos.entity.AiRole;
import com.novelos.entity.ApiSource;
import com.novelos.mapper.ApiSourceMapper;
import dev.langchain4j.model.chat.ChatLanguageModel;
import dev.langchain4j.model.openai.OpenAiChatModel;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
public class AiIntegrationService {

    private final ApiSourceMapper apiSourceMapper;

    public AiIntegrationService(ApiSourceMapper apiSourceMapper) {
        this.apiSourceMapper = apiSourceMapper;
    }

    public String chat(AiRole role, String userMessage) {
        ChatLanguageModel model = buildModel(role);
        // We inject the system prompt configured in the role
        // For simple chat, we can just use generate(userMessage) if system prompt is
        // set in model builder logic
        // But OpenAiChatModel builder doesn't take system prompt directly, it takes it
        // in messages.
        // So we should construct messages.

        // However, specifically for OpenAiChatModel, system prompt is usually part of
        // the messages list.
        // LangChain4j 'generate' taking string usually just sends a user message.
        // We'll use the low-level generate with messages if needed, or simple string
        // for V1.
        // Let's stick to simple string generate for now, but pre-pend System Prompt if
        // possible or use a higher abstraction.

        // Better approach:
        try {
            String result = model.generate(role.getSystemPrompt() + "\n\n" + userMessage);
            return result;
        } catch (Exception e) {
            // TODO: handle exception
            throw new RuntimeException("API Service error " + e.getMessage());
        }

    }

    private ChatLanguageModel buildModel(AiRole role) {
        ApiSource source = apiSourceMapper.selectById(role.getApiSourceId());
        if (source == null || !source.getEnabled()) {
            throw new RuntimeException("API Source not found or disabled for role: " + role.getRoleType());
        }

        // We assume OpenAI compatible for now as per plan
        if ("openai".equalsIgnoreCase(source.getProvider()) || "ollama".equalsIgnoreCase(source.getProvider())) {
            return OpenAiChatModel.builder()
                    .apiKey(source.getApiKey() == null || source.getApiKey().isEmpty() ? "demo" : source.getApiKey())
                    .baseUrl(source.getBaseUrl())
                    .modelName(source.getModelName())
                    .temperature(role.getTemperature())
                    .timeout(Duration.ofSeconds(300))
                    .logRequests(true)
                    .logResponses(true)
                    .build();
        }

        throw new UnsupportedOperationException("Provider not supported: " + source.getProvider());
    }
}
