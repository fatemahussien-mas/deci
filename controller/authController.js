exports.login = async (req, res) => {
    const { username, password } = req.body;
    if (username === 'admin' && password === '123456') {
        res.cookie('userSession', JSON.stringify({ username: 'admin', role: 'admin' }), {
            maxAge: 24 * 60 * 60 * 1000, // 1 day
            httpOnly: false, // client-readable for UI convenience
            sameSite: 'lax'
        });
        return res.status(200).json({ username: 'admin', role: 'admin' });
    } else if (username === 'fatema' && password === '123456') {
        res.cookie('userSession', JSON.stringify({ username: 'fatema', role: 'user' }), {
            maxAge: 24 * 60 * 60 * 1000,
            httpOnly: false,
            sameSite: 'lax'
        });
        return res.status(200).json({ username: 'fatema', role: 'user' });
    }
    return res.status(401).json({ message: 'Invalid username or password' });
};

exports.logout = async (req, res) => {
    res.clearCookie('userSession');
    res.status(200).json({ message: 'Logged out successfully' });
};

exports.me = async (req, res) => {
    const sessionCookie = req.cookies.userSession;
    if (sessionCookie) {
        try {
            const user = JSON.parse(sessionCookie);
            return res.status(200).json(user);
        } catch (e) {
            return res.status(200).json(null);
        }
    }
    res.status(200).json(null);
};
