import { ChatBot, ConfigService } from '@config/env.config';
import { Logger } from '@config/logger.config';
import axios from 'axios';

export type ChatBotForwardedMessage = {
  event: 'messages.upsert';
  instance: string;
  instanceId: string;
  data: unknown;
};

const REQUEST_TIMEOUT_MS = 10000;

export class ChatBotMessagesService {
  private readonly logger = new Logger('ChatBotMessagesService');

  constructor(private readonly configService: ConfigService) {}

  public async forwardReceivedMessage(instanceName: string, instanceId: string, message: unknown): Promise<void> {
    const url = this.configService.get<ChatBot>('CHAT_BOT').URL_MESSAGES?.trim();

    if (!url) {
      return;
    }

    const payload: ChatBotForwardedMessage = {
      event: 'messages.upsert',
      instance: instanceName,
      instanceId,
      data: message,
    };

    try {
      await axios.post(url, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: REQUEST_TIMEOUT_MS,
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to forward Baileys message to ${url}: ${reason}`);
    }
  }
}
