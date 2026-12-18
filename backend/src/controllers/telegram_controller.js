// backend/src/controllers/telegram_controller.js
import crypto from 'crypto';
import prisma, { isValidId, withMongoId } from '../config/prisma.js';
import telegramService from '../services/telegram_service.js';
import { updateOrderStatus } from '../services/order.service.js';

const PAGE_SIZE = 10;

const getPageNumber = (value) => {
  const page = Number.parseInt(value, 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
};

const getWindowStart = (hours) => {
  const date = new Date();
  date.setHours(date.getHours() - hours);
  return date;
};

const buildStatistics = async () => {
  const since24h = getWindowStart(24);

  const [
    totalUsers,
    newUsers24h,
    totalOrders,
    newOrders24h,
    paidOrders,
    pendingOrders,
    revenueResult,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: since24h } } }),
    prisma.order.count(),
    prisma.order.count({ where: { createdAt: { gte: since24h } } }),
    prisma.order.count({ where: { paymentStatus: 'paid' } }),
    prisma.order.count({ where: { paymentStatus: 'pending' } }),
    prisma.order.aggregate({
      where: { paymentStatus: 'paid' },
      _sum: { grandTotal: true },
    }),
  ]);

  return {
    totalUsers,
    newUsers24h,
    totalOrders,
    newOrders24h,
    paidOrders,
    pendingOrders,
    totalRevenue: revenueResult._sum?.grandTotal || 0,
    currency: 'UZS',
  };
};

const buildUsersPage = async (page) => {
  const safePage = getPageNumber(page);
  const totalUsers = await prisma.user.count();
  const totalPages = Math.max(1, Math.ceil(totalUsers / PAGE_SIZE));
  const currentPage = Math.min(safePage, totalPages);
  const skip = (currentPage - 1) * PAGE_SIZE;

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    skip,
    take: PAGE_SIZE,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      is_admin: true,
      createdAt: true,
    },
  });

  return {
    users: withMongoId(users),
    page: currentPage,
    totalPages,
    totalUsers,
  };
};

const buildOrdersPage = async (page, { pendingOnly = false } = {}) => {
  const where = pendingOnly
    ? { orderStatus: { in: ['created', 'confirmed', 'in_production', 'ready'] } }
    : {};
  const safePage = getPageNumber(page);
  const totalOrders = await prisma.order.count({ where });
  const totalPages = Math.max(1, Math.ceil(totalOrders / PAGE_SIZE));
  const currentPage = Math.min(safePage, totalPages);
  const skip = (currentPage - 1) * PAGE_SIZE;

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    skip,
    take: PAGE_SIZE,
    select: {
      id: true,
      orderNumber: true,
      grandTotal: true,
      currency: true,
      paymentStatus: true,
      orderStatus: true,
      deliveryAddress: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
    },
  });

  return {
    orders: orders.map((o) => ({
      ...withMongoId(o),
      user: o.user ? withMongoId(o.user) : null,
    })),
    page: currentPage,
    totalPages,
    totalOrders,
    title: pendingOnly ? 'Pending Orders' : 'Orders',
  };
};

const sendPanel = async ({ chatId, messageId, mode, payload, keyboard }) => {
  const message =
    mode === 'users'
      ? telegramService.formatUsersMessage(payload)
      : mode === 'orders'
        ? telegramService.formatOrdersMessage(payload)
        : telegramService.formatStatisticsMessage(payload);

  if (messageId) {
    return telegramService.editMessageText(chatId, messageId, message, {
      reply_markup: keyboard,
    });
  }

  return telegramService.sendMessage(message, {
    chat_id: chatId,
    reply_markup: keyboard,
  });
};

const sendMainMenu = async ({ chatId, messageId = null } = {}) => {
  const stats = await buildStatistics();
  return sendPanel({
    chatId,
    messageId,
    mode: 'stats',
    payload: stats,
    keyboard: telegramService.buildAdminKeyboard(),
  });
};

const sendUsersPanel = async ({ chatId, messageId = null, page = 1 } = {}) => {
  const payload = await buildUsersPage(page);
  return sendPanel({
    chatId,
    messageId,
    mode: 'users',
    payload,
    keyboard: telegramService.buildPaginationKeyboard(
      'users',
      payload.page,
      payload.totalPages
    ),
  });
};

const sendOrdersPanel = async ({ chatId, messageId = null, page = 1, pendingOnly = false } = {}) => {
  const payload = await buildOrdersPage(page, { pendingOnly });
  return sendPanel({
    chatId,
    messageId,
    mode: 'orders',
    payload,
    keyboard: telegramService.buildPaginationKeyboard(
      pendingOnly ? 'pending' : 'orders',
      payload.page,
      payload.totalPages
    ),
  });
};

const sendOrderDetail = async ({ chatId, messageId = null, orderIdOrNumber }) => {
  const ref = String(orderIdOrNumber || '').trim();
  const order = await prisma.order.findFirst({
    where: isValidId(ref) ? { id: ref } : { orderNumber: ref.replace(/^#/, '') },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
  });

  if (!order) {
    return telegramService.sendMessage(`Order <b>${ref}</b> not found.`, {
      chat_id: chatId,
      reply_markup: telegramService.buildAdminKeyboard(),
    });
  }

  const mapped = withMongoId(order);
  if (order.user) mapped.user = withMongoId(order.user);

  const text = telegramService.formatOrderDetailMessage(mapped);
  const keyboard = telegramService.buildOrderActionKeyboard(
    mapped.id,
    mapped.orderStatus,
    mapped.paymentStatus
  );

  if (messageId) {
    return telegramService.editMessageText(chatId, messageId, text, { reply_markup: keyboard });
  }
  return telegramService.sendMessage(text, { chat_id: chatId, reply_markup: keyboard });
};

const handleCommand = async (message) => {
  const chatId = message.chat?.id;
  const text = String(message.text || '').trim();
  const [rawCmd, ...args] = text.split(/\s+/);
  const command = rawCmd.split('@')[0].toLowerCase();

  switch (command) {
    case '/start':
    case '/menu':
    case '/dashboard':
    case '/stats':
      await sendMainMenu({ chatId });
      break;
    case '/users':
      await sendUsersPanel({ chatId, page: 1 });
      break;
    case '/orders':
      await sendOrdersPanel({ chatId, page: 1, pendingOnly: false });
      break;
    case '/pending':
      await sendOrdersPanel({ chatId, page: 1, pendingOnly: true });
      break;
    case '/order':
      if (args[0]) {
        await sendOrderDetail({ chatId, orderIdOrNumber: args[0] });
      } else {
        await telegramService.sendMessage('Usage: <code>/order ORD-261218-XXXXXX</code>', {
          chat_id: chatId,
        });
      }
      break;
    case '/help':
      await telegramService.sendMessage(telegramService.formatHelpMessage(), {
        chat_id: chatId,
        reply_markup: telegramService.buildAdminKeyboard(),
      });
      break;
    default:
      break;
  }
};

const handleCallbackQuery = async (callbackQuery) => {
  const chatId = callbackQuery.message?.chat?.id;
  const messageId = callbackQuery.message?.message_id;
  const data = String(callbackQuery.data || '');

  if (data === 'lf:menu' || data === 'lf:refresh' || data === 'lf:stats') {
    await telegramService.answerCallbackQuery(callbackQuery.id);
    await sendMainMenu({ chatId, messageId });
    return;
  }

  const [prefix, action, arg1, arg2] = data.split(':');

  if (prefix !== 'lf') {
    await telegramService.answerCallbackQuery(callbackQuery.id);
    return;
  }

  if (action === 'users') {
    await telegramService.answerCallbackQuery(callbackQuery.id);
    await sendUsersPanel({ chatId, messageId, page: getPageNumber(arg1) });
    return;
  }

  if (action === 'orders') {
    await telegramService.answerCallbackQuery(callbackQuery.id);
    await sendOrdersPanel({ chatId, messageId, page: getPageNumber(arg1), pendingOnly: false });
    return;
  }

  if (action === 'pending') {
    await telegramService.answerCallbackQuery(callbackQuery.id);
    await sendOrdersPanel({ chatId, messageId, page: getPageNumber(arg1), pendingOnly: true });
    return;
  }

  if (action === 'order' && arg1) {
    await telegramService.answerCallbackQuery(callbackQuery.id);
    await sendOrderDetail({ chatId, messageId, orderIdOrNumber: arg1 });
    return;
  }

  if ((action === 'ostatus' || action === 'pstatus') && arg1 && arg2) {
    try {
      const updated = await updateOrderStatus(
        arg1,
        action === 'ostatus' ? { orderStatus: arg2 } : { paymentStatus: arg2 }
      );
      await telegramService.answerCallbackQuery(callbackQuery.id, `Updated to ${arg2}`);
      const text = telegramService.formatOrderDetailMessage(updated);
      const keyboard = telegramService.buildOrderActionKeyboard(
        updated.id,
        updated.orderStatus,
        updated.paymentStatus
      );
      await telegramService.editMessageText(chatId, messageId, text, { reply_markup: keyboard });
    } catch (err) {
      await telegramService.answerCallbackQuery(callbackQuery.id, err.message || 'Update failed');
    }
    return;
  }

  await telegramService.answerCallbackQuery(callbackQuery.id);
};

/**
 * Get Telegram configuration status
 */
export const getTelegramStatus = async (req, res) => {
  try {
    const isConfigured = telegramService.isConfigured();
    const testResult = await telegramService.testConnection();

    res.status(200).json({
      success: true,
      configured: isConfigured,
      bot_token: process.env.TELEGRAM_BOT_TOKEN ? '***configured***' : 'not set',
      group_chat_id: process.env.TELEGRAM_GROUP_CHAT_ID ? '***configured***' : 'not set',
      webhook_url: process.env.TELEGRAM_WEBHOOK_URL ? '***configured***' : 'not set',
      connection_test: testResult,
    });
  } catch (error) {
    console.error('Get Telegram status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get Telegram status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Test Telegram connection
 */
export const testTelegramConnection = async (req, res) => {
  try {
    const testResult = await telegramService.testConnection();

    res.status(testResult.success ? 200 : 400).json({
      success: testResult.success,
      message: testResult.message,
      bot: testResult.bot,
    });
  } catch (error) {
    console.error('Test Telegram connection error:', error);
    res.status(500).json({
      success: false,
      message: 'Connection test failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Configure Telegram webhook
 */
export const setupTelegramWebhook = async (req, res) => {
  try {
    const webhookUrl = req.body.webhookUrl || process.env.TELEGRAM_WEBHOOK_URL;

    if (!webhookUrl) {
      return res.status(400).json({
        success: false,
        message: 'Webhook URL is required',
      });
    }

    const result = await telegramService.setWebhook(webhookUrl, {
      secret_token: process.env.TELEGRAM_WEBHOOK_SECRET || undefined,
      drop_pending_updates: req.body.dropPendingUpdates === true,
    });

    return res.status(result.success ? 200 : 400).json({
      success: result.success,
      message: result.message,
      result: result.result,
    });
  } catch (error) {
    console.error('Setup Telegram webhook error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to setup webhook',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Remove Telegram webhook
 */
export const removeTelegramWebhook = async (req, res) => {
  try {
    const result = await telegramService.deleteWebhook({
      drop_pending_updates: req.body?.dropPendingUpdates === true,
    });

    return res.status(result.success ? 200 : 400).json({
      success: result.success,
      message: result.message,
      result: result.result,
    });
  } catch (error) {
    console.error('Remove Telegram webhook error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to remove webhook',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Chats allowed to use bot commands: the admin group plus optional extra chat ids
 * (TELEGRAM_ADMIN_CHAT_IDS, comma-separated). Everyone else is ignored, otherwise
 * anyone who finds the bot could read the customer list with /users.
 */
const getAdminChatIds = () =>
  new Set(
    [process.env.TELEGRAM_GROUP_CHAT_ID, ...(process.env.TELEGRAM_ADMIN_CHAT_IDS || '').split(',')]
      .map((id) => String(id || '').trim())
      .filter(Boolean)
  );

const isValidWebhookSecret = (req) => {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!expected) {
    // Without a secret we cannot authenticate Telegram; the chat allowlist below
    // still keeps data inside the admin chats. Production must set the secret.
    return process.env.NODE_ENV !== 'production';
  }
  const received = Buffer.from(String(req.headers['x-telegram-bot-api-secret-token'] || ''));
  const wanted = Buffer.from(expected);
  return received.length === wanted.length && crypto.timingSafeEqual(received, wanted);
};

/**
 * Telegram webhook receiver for commands and inline buttons
 */
export const handleTelegramWebhook = async (req, res) => {
  try {
    if (!isValidWebhookSecret(req)) {
      return res.status(401).json({ success: false });
    }

    const update = req.body || {};
    const chatId = String(
      update.message?.chat?.id ?? update.callback_query?.message?.chat?.id ?? ''
    );

    if (!chatId || !getAdminChatIds().has(chatId)) {
      // Acknowledge so Telegram does not retry, but do nothing.
      return res.status(200).json({ success: true });
    }

    if (update.message?.text) {
      await handleCommand(update.message);
    }

    if (update.callback_query) {
      await handleCallbackQuery(update.callback_query);
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Telegram webhook error:', error);
    return res.status(200).json({ success: false });
  }
};

/**
 * Send test message to group
 */
export const sendTestMessage = async (req, res) => {
  try {
    if (!telegramService.isConfigured()) {
      return res.status(400).json({
        success: false,
        message: 'Telegram bot not configured',
      });
    }

    const testMessage = `
<b>✅ Test Message from Lux Furniture Admin</b>

This is a test message to verify Telegram bot configuration.

<b>Status:</b> Working correctly!
<b>Time:</b> ${new Date().toLocaleString()}
    `.trim();

    const result = await telegramService.sendMessage(testMessage, {
      reply_markup: telegramService.buildAdminKeyboard(),
    });

    if (result) {
      return res.status(200).json({
        success: true,
        message: 'Test message sent successfully',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to send test message',
    });
  } catch (error) {
    console.error('Send test message error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send test message',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * Handle contact form submission
 */
export const submitContactForm = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    const cleanName = typeof name === 'string' ? name.trim().slice(0, 100) : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase().slice(0, 150) : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim().slice(0, 30) : null;
    const cleanSubject = typeof subject === 'string' ? subject.trim().slice(0, 150) : '';
    const cleanMessage = typeof message === 'string' ? message.trim().slice(0, 2000) : '';

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format',
      });
    }

    const contactData = {
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone || null,
      subject: cleanSubject,
      message: cleanMessage,
    };

    await telegramService.notifyContactForm(contactData, {
      reply_markup: telegramService.buildAdminKeyboard(),
    });

    res.status(200).json({
      success: true,
      message: 'Contact form submitted successfully',
    });
  } catch (error) {
    console.error('Contact form submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit contact form',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};
