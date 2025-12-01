const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = 3000;

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// 데이터 파일 경로
const DATA_DIR = path.join(__dirname, 'data');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');
const ADMIN_FILE = path.join(DATA_DIR, 'admin.json');

// 초기 데이터 생성
function initData() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(INQUIRIES_FILE)) {
        fs.writeFileSync(INQUIRIES_FILE, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(CONFIG_FILE)) {
        fs.writeFileSync(CONFIG_FILE, JSON.stringify({
            telegram: {
                botToken: '',
                chatId: '',
                enabled: false
            },
            tistory: {
                accessToken: '',
                blogName: '',
                enabled: false
            }
        }, null, 2));
    }
    if (!fs.existsSync(ADMIN_FILE)) {
        fs.writeFileSync(ADMIN_FILE, JSON.stringify({
            username: 'admin',
            password: 'indl2024!'
        }, null, 2));
    }
}

initData();

// 헬퍼 함수
function readJSON(file) {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJSON(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// 메인 페이지
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 관리자 페이지
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// 관리자 로그인
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    const admin = readJSON(ADMIN_FILE);
    
    if (username === admin.username && password === admin.password) {
        res.json({ success: true, message: 'Login successful' });
    } else {
        res.json({ success: false, message: 'Invalid credentials' });
    }
});

// 비밀번호 변경
app.post('/api/admin/change-password', (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const admin = readJSON(ADMIN_FILE);
    
    if (currentPassword === admin.password) {
        admin.password = newPassword;
        writeJSON(ADMIN_FILE, admin);
        res.json({ success: true, message: 'Password changed' });
    } else {
        res.json({ success: false, message: 'Current password is incorrect' });
    }
});

// 문의사항 등록
app.post('/api/inquiries', (req, res) => {
    const { name, email, phone, company, service, message } = req.body;
    const inquiries = readJSON(INQUIRIES_FILE);
    
    const newInquiry = {
        id: Date.now(),
        name,
        email,
        phone,
        company: company || '',
        service,
        message,
        status: 'pending',
        createdAt: new Date().toISOString(),
        reply: ''
    };
    
    inquiries.unshift(newInquiry);
    writeJSON(INQUIRIES_FILE, inquiries);
    
    // 텔레그램 알림 전송
    sendTelegramNotification(newInquiry);
    
    res.json({ success: true, message: 'Inquiry submitted successfully' });
});

// 문의사항 목록 조회
app.get('/api/inquiries', (req, res) => {
    const inquiries = readJSON(INQUIRIES_FILE);
    res.json(inquiries);
});

// 문의사항 상태 업데이트
app.put('/api/inquiries/:id', (req, res) => {
    const { id } = req.params;
    const { status, reply } = req.body;
    const inquiries = readJSON(INQUIRIES_FILE);
    
    const index = inquiries.findIndex(i => i.id === parseInt(id));
    if (index !== -1) {
        inquiries[index].status = status || inquiries[index].status;
        inquiries[index].reply = reply || inquiries[index].reply;
        writeJSON(INQUIRIES_FILE, inquiries);
        res.json({ success: true });
    } else {
        res.json({ success: false, message: 'Inquiry not found' });
    }
});

// 문의사항 삭제
app.delete('/api/inquiries/:id', (req, res) => {
    const { id } = req.params;
    let inquiries = readJSON(INQUIRIES_FILE);
    
    inquiries = inquiries.filter(i => i.id !== parseInt(id));
    writeJSON(INQUIRIES_FILE, inquiries);
    res.json({ success: true });
});

// 설정 조회
app.get('/api/config', (req, res) => {
    const config = readJSON(CONFIG_FILE);
    res.json(config);
});

// 설정 저장
app.post('/api/config', (req, res) => {
    const config = req.body;
    writeJSON(CONFIG_FILE, config);
    res.json({ success: true });
});

// 텔레그램 알림 전송
async function sendTelegramNotification(inquiry) {
    const config = readJSON(CONFIG_FILE);
    if (!config.telegram.enabled || !config.telegram.botToken || !config.telegram.chatId) {
        return;
    }
    
    const message = `📩 새로운 문의가 접수되었습니다\n\n` +
        `👤 이름: ${inquiry.name}\n` +
        `📧 이메일: ${inquiry.email}\n` +
        `📱 연락처: ${inquiry.phone}\n` +
        `🏢 회사: ${inquiry.company || '-'}\n` +
        `📋 서비스: ${inquiry.service}\n` +
        `💬 내용: ${inquiry.message}\n\n` +
        `⏰ 접수시간: ${new Date(inquiry.createdAt).toLocaleString('ko-KR')}`;
    
    try {
        await axios.post(`https://api.telegram.org/bot${config.telegram.botToken}/sendMessage`, {
            chat_id: config.telegram.chatId,
            text: message,
            parse_mode: 'HTML'
        });
    } catch (error) {
        console.error('Telegram notification failed:', error.message);
    }
}

// 텔레그램 광고 발송
app.post('/api/telegram/send-ad', async (req, res) => {
    const { message, chatIds } = req.body;
    const config = readJSON(CONFIG_FILE);
    
    if (!config.telegram.botToken) {
        return res.json({ success: false, message: 'Telegram bot token not configured' });
    }
    
    const results = [];
    const targetIds = chatIds ? chatIds.split(',').map(id => id.trim()) : [config.telegram.chatId];
    
    for (const chatId of targetIds) {
        try {
            await axios.post(`https://api.telegram.org/bot${config.telegram.botToken}/sendMessage`, {
                chat_id: chatId,
                text: message,
                parse_mode: 'HTML'
            });
            results.push({ chatId, success: true });
        } catch (error) {
            results.push({ chatId, success: false, error: error.message });
        }
    }
    
    res.json({ success: true, results });
});

// 티스토리 글 발행
app.post('/api/tistory/post', async (req, res) => {
    const { title, content, tag, visibility } = req.body;
    const config = readJSON(CONFIG_FILE);
    
    if (!config.tistory.accessToken || !config.tistory.blogName) {
        return res.json({ success: false, message: 'Tistory not configured' });
    }
    
    try {
        const response = await axios.post('https://www.tistory.com/apis/post/write', null, {
            params: {
                access_token: config.tistory.accessToken,
                blogName: config.tistory.blogName,
                title: title,
                content: content,
                tag: tag || '',
                visibility: visibility || '0'
            }
        });
        
        res.json({ success: true, data: response.data });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

// 티스토리 인증 URL 생성
app.get('/api/tistory/auth-url', (req, res) => {
    const clientId = req.query.clientId;
    const redirectUri = `http://localhost:${PORT}/api/tistory/callback`;
    const authUrl = `https://www.tistory.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code`;
    res.json({ authUrl });
});

// 티스토리 콜백
app.get('/api/tistory/callback', async (req, res) => {
    const { code } = req.query;
    res.send(`<script>
        window.opener.postMessage({ type: 'tistory-auth', code: '${code}' }, '*');
        window.close();
    </script>`);
});

app.listen(PORT, () => {
    console.log(`INDL Homepage Server running at http://localhost:${PORT}`);
    console.log(`Admin page: http://localhost:${PORT}/admin`);
});
