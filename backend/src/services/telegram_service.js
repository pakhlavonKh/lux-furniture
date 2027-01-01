// backend/src/services/telegram_service.js
import axios from 'axios';
import { describeOrderItem } from '../utils/order_item.js';

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Telegram refuses messages longer than 4096 characters. */
const MESSAGE_LIMIT = 4096;

/** Models of a request, as many as fit: the whole list is in the admin panel. */
const describeLeadItems = (items, limit) => {
  const lines = [];
  let length = 0;
  for (const [index, item] of items.entries()) {
    const details = [item.size, item.material, item.color, item.note, item.sku].filter(Boolean).join(', ');
    const line = `${index + 1}. ${escapeHtml(item.name)}: <b>${item.quantity}</b>${details ? `\n    ${escapeHtml(details)}` : ''}`;
    if (length + line.length > limit) {
      lines.push(`… and ${items.length - index} more, see the admin panel`);
      break;
    }
    lines.push(line);
    length += line.length + 1;
  }
  return lines.join('\n');
};

const formatMoney = (value) => {
  const numericValue = Number(value || 0);
  return new Intl.NumberFormat('en-US').format(numericValue);
};

// Customers wait for these calls (checkout, request form): a silent Telegram must not hold them.
const TELEGRAM_TIMEOUT_MS = 8000;

class TelegramService {
  constructor() {
    this.http = axios.create({ timeout: TELEGRAM_TIMEOUT_MS });
    this.bot_token = process.env.TELEGRAM_BOT_TOKEN;
    this.group_chat_id = process.env.TELEGRAM_GROUP_CHAT_ID;
    this.api_url = `https://api.telegram.org/bot${this.bot_token}`;
  }

  /**
   * Check if Telegram bot is configured
   */
  isConfigured() {
    return !!this.bot_token && !!this.group_chat_id;
  }

  /**
   * Send a message to the configured group
   * @param {string} message - The message text
   * @param {object} options - Additional options (parse_mode, etc)
   * @returns {Promise<object>} - API response
   */
  async sendMessage(message, options = {}) {
    try {
      if (!this.isConfigured()) {
        console.warn('Telegram bot not configured');
        return null;
      }

      const response = await this.http.post(`${this.api_url}/sendMessage`, {
        chat_id: options.chat_id || options.chatId || this.group_chat_id,
        text: message,
        parse_mode: options.parse_mode || 'HTML',
        disable_web_page_preview:
          options.disable_web_page_preview ?? true,
        reply_markup: options.reply_markup,
      });

      return response.data;
    } catch (error) {
      console.error('Telegram API error:', error.message);
      return null;
    }
  }

  /**
   * Send a file to the configured group
   * @param {{ name: string, buffer: Buffer }} file
   */
  async sendDocument(file, options = {}) {
    try {
      if (!this.isConfigured()) return null;

      const form = new FormData();
      form.append('chat_id', String(options.chat_id || this.group_chat_id));
      if (options.caption) form.append('caption', String(options.caption).slice(0, 1000));
      form.append('document', new Blob([file.buffer]), file.name);
      const response = await this.http.post(`${this.api_url}/sendDocument`, form, { timeout: 60000 });

      return response.data;
    } catch (error) {
      console.error('Telegram sendDocument error:', error.message);
      return null;
    }
  }

  async editMessageText(chatId, messageId, message, options = {}) {
    try {
      if (!this.isConfigured()) {
        console.warn('Telegram bot not configured');
        return null;
      }

      const response = await this.http.post(`${this.api_url}/editMessageText`, {
        chat_id: chatId,
        message_id: messageId,
        text: message,
        parse_mode: options.parse_mode || 'HTML',
        disable_web_page_preview:
          options.disable_web_page_preview ?? true,
        reply_markup: options.reply_markup,
      });

      return response.data;
    } catch (error) {
      console.error('Telegram editMessageText error:', error.message);
      return null;
    }
  }

  async answerCallbackQuery(callbackQueryId, text = '') {
    try {
      if (!this.isConfigured()) {
        return null;
      }

      const response = await this.http.post(
        `${this.api_url}/answerCallbackQuery`,
        {
          callback_query_id: callbackQueryId,
          text,
        }
      );

      return response.data;
    } catch (error) {
      console.error('Telegram answerCallbackQuery error:', error.message);
      return null;
    }
  }

  async setWebhook(webhookUrl, options = {}) {
    try {
      if (!this.bot_token) {
        return {
          success: false,
          message: 'Bot token not configured',
        };
      }

      const response = await this.http.post(`${this.api_url}/setWebhook`, {
        url: webhookUrl,
        allowed_updates: options.allowed_updates || ['message', 'callback_query'],
        secret_token: options.secret_token,
        drop_pending_updates: options.drop_pending_updates ?? false,
      });

      return {
        success: !!response.data.ok,
        message: response.data.ok ? 'Webhook configured' : 'Webhook setup failed',
        result: response.data.result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  async deleteWebhook(options = {}) {
    try {
      if (!this.bot_token) {
        return {
          success: false,
          message: 'Bot token not configured',
        };
      }

      const response = await this.http.post(`${this.api_url}/deleteWebhook`, {
        drop_pending_updates: options.drop_pending_updates ?? false,
      });

      return {
        success: !!response.data.ok,
        message: response.data.ok ? 'Webhook removed' : 'Webhook removal failed',
        result: response.data.result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  buildAdminKeyboard() {
    return {
      inline_keyboard: [
        [
          { text: '📊 Statistics', callback_data: 'lf:stats' },
          { text: '👥 Users', callback_data: 'lf:users:1' },
        ],
        [
          { text: '⏳ Pending Orders', callback_data: 'lf:pending:1' },
          { text: '🛍️ All Orders', callback_data: 'lf:orders:1' },
        ],
        [
          { text: '🔄 Refresh', callback_data: 'lf:refresh' },
        ],
      ],
    };
  }

  buildOrderActionKeyboard(orderId, orderStatus = 'created', paymentStatus = 'pending') {
    const id = String(orderId);
    const rows = [];
    const statusRow = [];

    if (orderStatus === 'created') {
      statusRow.push({ text: '✅ Confirm', callback_data: `lf:ostatus:${id}:confirmed` });
    } else if (orderStatus === 'confirmed' || orderStatus === 'in_production' || orderStatus === 'ready') {
      statusRow.push({ text: '🚚 Ship', callback_data: `lf:ostatus:${id}:shipped` });
    } else if (orderStatus === 'shipped') {
      statusRow.push({ text: '✔️ Deliver', callback_data: `lf:ostatus:${id}:delivered` });
    }

    if (paymentStatus !== 'paid' && orderStatus !== 'cancelled') {
      statusRow.push({ text: '💰 Mark Paid', callback_data: `lf:pstatus:${id}:paid` });
    }

    if (statusRow.length > 0) rows.push(statusRow);

    const secondRow = [];
    if (orderStatus !== 'cancelled' && orderStatus !== 'delivered') {
      secondRow.push({ text: '❌ Cancel', callback_data: `lf:ostatus:${id}:cancelled` });
    }
    secondRow.push({ text: '🔄 Refresh', callback_data: `lf:order:${id}` });
    rows.push(secondRow);

    rows.push([
      { text: '🛍️ Orders', callback_data: 'lf:orders:1' },
      { text: '🏠 Menu', callback_data: 'lf:menu' },
    ]);

    return { inline_keyboard: rows };
  }

  buildPaginationKeyboard(type, page, totalPages) {
    const buttons = [];

    if (page > 1) {
      buttons.push({
        text: '◀️ Previous',
        callback_data: `lf:${type}:${page - 1}`,
      });
    }

    buttons.push({
      text: `Page ${page}/${totalPages}`,
      callback_data: 'lf:refresh',
    });

    if (page < totalPages) {
      buttons.push({
        text: 'Next ▶️',
        callback_data: `lf:${type}:${page + 1}`,
      });
    }

    return {
      inline_keyboard: [buttons, [{ text: '🏠 Menu', callback_data: 'lf:menu' }]],
    };
  }

  /**
   * Format order notification message
   */
  formatOrderMessage(orderData) {
    const {
      orderId,
      customerName,
      customerEmail,
      customerPhone,
      amount,
      currency,
      products,
      items,
      paymentMethod,
      deliveryAddress,
      orderStatus,
      isGuest,
    } = orderData;

    const orderItems = items || products || [];

    const productList = orderItems.length
      ? orderItems
          .map((p) => {
            const name = escapeHtml(
              p.name || p.nameSnapshot || p.productName || 'Item'
            );
            const quantity = Number(p.quantity || 1);
            const price =
              p.totalItemPrice ?? p.price ?? p.priceSnapshot ?? 0;

            const details = describeOrderItem(p);

            return `  • <b>${name}</b> - ${quantity}x ${formatMoney(price)} ${escapeHtml(currency || 'UZS')}${details ? `\n    ${escapeHtml(details)}` : ''}`;
          })
          .join('\n')
      : '  • No items provided';

    const addressLines = deliveryAddress
      ? [
          deliveryAddress.fullName,
          deliveryAddress.phone,
          deliveryAddress.city,
          deliveryAddress.address,
        ]
          .filter(Boolean)
          .map((line) => escapeHtml(line))
          .join('\n')
      : null;

    return `
<b>🛍️ New Order Placed</b>

<b>Order ID:</b> #${escapeHtml(orderId)}
<b>Customer:</b> ${escapeHtml(customerName)}${isGuest ? ' (guest checkout, no account)' : ''}
${customerEmail ? `<b>Email:</b> ${escapeHtml(customerEmail)}\n` : ''}<b>Phone:</b> ${escapeHtml(customerPhone)}

<b>Products:</b>
${productList}

<b>Total:</b> ${formatMoney(amount)} ${escapeHtml(currency)}
<b>Payment Method:</b> ${escapeHtml(paymentMethod)}
<b>Order Status:</b> ${escapeHtml(orderStatus || 'created')}

${addressLines ? `<b>Delivery:</b>\n${addressLines}\n` : ''}

<b>Status:</b> Pending confirmation
<b>Time:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  /**
   * Format contact form message
   */
  formatContactMessage(contactData) {
    const { name, email, phone, subject, message, items = [] } = contactData;

    const head = `
<b>📧 New Contact Form Submission</b>

<b>Name:</b> ${escapeHtml(name)}
<b>Phone:</b> ${phone ? escapeHtml(phone) : 'Not provided'}
${email ? `<b>Email:</b> ${escapeHtml(email)}\n` : ''}
<b>Subject:</b> ${escapeHtml(subject)}
${message ? `\n<b>Message:</b>\n${escapeHtml(message)}\n` : ''}`.trim();
    const foot = `<b>Received:</b> ${new Date().toLocaleString()}`;
    const list = items.length > 0
      ? `<b>Items:</b>\n${describeLeadItems(items, MESSAGE_LIMIT - head.length - foot.length - 120)}`
      : '';

    return [head, list, foot].filter(Boolean).join('\n\n');
  }

  /**
   * Format payment notification message
   */
  formatPaymentMessage(paymentData) {
    const { transactionId, amount, currency, status, method, userId } = paymentData;
    const statusLabel = String(status || 'pending').toUpperCase();

    return `
<b>💳 Payment ${statusLabel}</b>

<b>Transaction ID:</b> <code>${escapeHtml(transactionId)}</code>
<b>Amount:</b> ${formatMoney(amount)} ${escapeHtml(currency)}
<b>Method:</b> ${escapeHtml(method)}
<b>Status:</b> ${escapeHtml(status)}
<b>User ID:</b> ${escapeHtml(userId)}

<b>Time:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  /**
   * Format user registration message
   */
  formatUserRegistrationMessage(userData) {
    const { email, phone, name, isAdmin } = userData;
    const contacts = [
      phone ? `<b>Phone:</b> ${escapeHtml(phone)}` : null,
      email ? `<b>Email:</b> ${escapeHtml(email)}` : null,
    ].filter(Boolean).join('\n');

    return `
<b>👤 New User Registration</b>

${contacts}
<b>Name:</b> ${escapeHtml(name)}
<b>Role:</b> ${isAdmin ? '🔑 Admin' : 'User'}

<b>Registered:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  formatStatisticsMessage(stats) {
    return `
<b>📊 Lux Furniture Statistics</b>

<b>Total Users:</b> ${formatMoney(stats.totalUsers)}
<b>New Users (24h):</b> ${formatMoney(stats.newUsers24h)}
<b>Total Orders:</b> ${formatMoney(stats.totalOrders)}
<b>New Orders (24h):</b> ${formatMoney(stats.newOrders24h)}
<b>Paid Orders:</b> ${formatMoney(stats.paidOrders)}
<b>Pending Orders:</b> ${formatMoney(stats.pendingOrders)}
<b>Completed Revenue:</b> ${formatMoney(stats.totalRevenue)} ${escapeHtml(stats.currency || 'UZS')}

<b>Last Update:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  formatUsersMessage({ users, page, totalPages, totalUsers }) {
    const startPosition = (page - 1) * 10 + 1;
    const lines = users.length
      ? users
          .map((user, index) => {
            const position = startPosition + index;
            const role = user.is_admin || user.role === 'admin' ? 'Admin' : 'User';
            const email = user.email ? `\n    Email: ${escapeHtml(user.email)}` : '';
            const phone = user.phone ? `\n    Phone: ${escapeHtml(user.phone)}` : '';

            return `
${position}. <b>${escapeHtml(user.name)}</b>${email}${phone}
    Role: ${escapeHtml(role)}
    Joined: ${new Date(user.createdAt).toLocaleDateString()}`.trim();
          })
          .join('\n\n')
      : 'No users found';

    return `
<b>👥 Users</b>

<b>Total:</b> ${formatMoney(totalUsers)}
<b>Page:</b> ${page}/${totalPages}

${lines}
    `.trim();
  }

  formatOrdersMessage({ orders, page, totalPages, totalOrders, title = 'Orders' }) {
    const startPosition = (page - 1) * 10 + 1;
    const lines = orders.length
      ? orders
          .map((order, index) => {
            const position = startPosition + index;
            const baseCustomer =
              order.user?.name ||
              order.deliveryAddress?.fullName ||
              order.user?.phone ||
              order.deliveryAddress?.phone ||
              order.user?.email ||
              'Unknown customer';
            const customer = order.user ? baseCustomer : `${baseCustomer} (guest)`;
            const status = `${order.paymentStatus || 'pending'} / ${order.orderStatus || 'created'}`;

            return `
${position}. <b>#${escapeHtml(order.orderNumber || order._id)}</b>
    Customer: ${escapeHtml(customer)}
    Amount: ${formatMoney(order.grandTotal)} ${escapeHtml(order.currency || 'UZS')}
    Status: ${escapeHtml(status)}
    Date: ${new Date(order.createdAt).toLocaleDateString()}`.trim();
          })
          .join('\n\n')
      : 'No orders found';

    return `
<b>🛍️ ${escapeHtml(title)}</b>

<b>Total:</b> ${formatMoney(totalOrders)}
<b>Page:</b> ${page}/${totalPages}

${lines}
    `.trim();
  }

  formatOrderDetailMessage(order) {
    const baseCustomer =
      order.user?.name ||
      order.deliveryAddress?.fullName ||
      order.user?.phone ||
      order.deliveryAddress?.phone ||
      order.user?.email ||
      'Unknown customer';
    const customer = order.user ? baseCustomer : `${baseCustomer} (guest)`;
    const phone = order.user?.phone || order.deliveryAddress?.phone;
    const items = Array.isArray(order.items) ? order.items : [];
    const itemLines = items.length
      ? items
          .map((i) => {
            const details = describeOrderItem(i);
            return `  • <b>${escapeHtml(i.nameSnapshot || 'Item')}</b> × ${Number(i.quantity || 1)} (${formatMoney(i.totalItemPrice ?? i.priceSnapshot ?? 0)} ${escapeHtml(order.currency || 'UZS')})${details ? `\n    ${escapeHtml(details)}` : ''}`;
          })
          .join('\n')
      : '  • No items';

    const addr = order.deliveryAddress
      ? [order.deliveryAddress.city, order.deliveryAddress.address].filter(Boolean).map(escapeHtml).join(', ')
      : '';

    return `
<b>📦 Order #${escapeHtml(order.orderNumber || order.id || order._id)}</b>

<b>Customer:</b> ${escapeHtml(customer)}
${phone ? `<b>Phone:</b> ${escapeHtml(phone)}\n` : ''}${addr ? `<b>Delivery:</b> ${addr}\n` : ''}<b>Order Status:</b> ${escapeHtml(order.orderStatus || 'created')}
<b>Payment:</b> ${escapeHtml(order.paymentMethod || 'manual')} (${escapeHtml(order.paymentStatus || 'pending')})
<b>Total:</b> ${formatMoney(order.grandTotal)} ${escapeHtml(order.currency || 'UZS')}

<b>Items:</b>
${itemLines}

<b>Created:</b> ${new Date(order.createdAt).toLocaleString()}
    `.trim();
  }

  formatHelpMessage() {
    return `
<b>🤖 Manaku Admin Bot Commands</b>

/menu — Open admin dashboard
/stats — Store statistics &amp; revenue
/pending — Pending orders
/orders — All orders (paginated)
/order &lt;number&gt; — Look up order by number
/users — Registered users (paginated)
/help — Show this help message
    `.trim();
  }

  /**
   * Format inventory alert message
   */
  formatInventoryAlertMessage(productData) {
    const { productId, productName, currentStock, threshold } = productData;

    return `
<b>⚠️ Low Inventory Alert</b>

<b>Product:</b> ${escapeHtml(productName)}
<b>Product ID:</b> ${escapeHtml(productId)}
<b>Current Stock:</b> ${escapeHtml(currentStock)} units
<b>Threshold:</b> ${escapeHtml(threshold)} units

<b>Alert:</b> Stock is running low!
<b>Time:</b> ${new Date().toLocaleString()}
    `.trim();
  }

  /**
   * Send order notification
   */
  async notifyOrder(orderData, options = {}) {
    const message = this.formatOrderMessage(orderData);
    return this.sendMessage(message, options);
  }

  /**
   * Send contact form notification
   */
  async notifyContactForm(contactData, options = {}, files = []) {
    const message = this.formatContactMessage(contactData);
    const sent = await this.sendMessage(message, options);
    // The files follow on their own: the customer does not wait for the upload.
    if (sent) {
      for (const file of files) {
        void this.sendDocument(file, { caption: `${contactData.name}, ${contactData.phone}` });
      }
    }
    return sent;
  }

  /**
   * Send payment notification
   */
  async notifyPayment(paymentData, options = {}) {
    const message = this.formatPaymentMessage(paymentData);
    return this.sendMessage(message, options);
  }

  /**
   * Send user registration notification
   */
  async notifyUserRegistration(userData, options = {}) {
    const message = this.formatUserRegistrationMessage(userData);
    return this.sendMessage(message, options);
  }

  /**
   * Send inventory alert
   */
  async alertInventory(productData, options = {}) {
    const message = this.formatInventoryAlertMessage(productData);
    return this.sendMessage(message, options);
  }

  /**
   * Test connection to Telegram bot
   */
  async testConnection() {
    try {
      if (!this.bot_token) {
        return {
          success: false,
          message: 'Bot token not configured',
        };
      }

      const response = await this.http.get(`${this.api_url}/getMe`);

      if (response.data.ok) {
        return {
          success: true,
          message: 'Bot connected successfully',
          bot: response.data.result,
        };
      }

      return {
        success: false,
        message: 'Failed to connect to bot',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }
}

export default new TelegramService();
