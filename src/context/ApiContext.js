import React, { createContext, useContext } from 'react';
import axios from 'axios';
import { useSocket } from './SocketContext';

export const ApiContext = createContext();

export const ApiProvider = ({ children }) => {
    const { BACKEND_URL } = useSocket();

    const api = axios.create({
        baseURL: BACKEND_URL,
        headers: {
            'Content-Type': 'application/json',
        },
    });

    // Services matching backend endpoints

    const topupCard = async (uid, amount, holderName) => {
        try {
            const body = { uid, amount };
            if (holderName) body.holderName = holderName;
            const res = await api.post('/topup', body);
            return res.data;
        } catch (error) {
            throw error.response?.data?.error || 'Topup failed';
        }
    };

    const payProduct = async (card_uid, product_id, quantity) => {
        try {
            const res = await api.post('/pay', { card_uid, product_id, quantity });
            return res.data;
        } catch (error) {
            throw error.response?.data?.message || 'Payment failed';
        }
    };

    const fetchCard = async (uid) => {
        try {
            const res = await api.get(`/card/${uid}`);
            return res.data;
        } catch (error) {
            throw error;
        }
    };

    const fetchProducts = async () => {
        try {
            const res = await api.get(`/products`);
            return res.data;
        } catch (error) {
            return [];
        }
    };

    const fetchStats = async () => {
        try {
            const [cardsRes, transactionsRes] = await Promise.all([
                api.get('/cards'),
                api.get('/transactions?limit=1000')
            ]);

            const cards = cardsRes.data;
            const txs = transactionsRes.data;

            const totalCards = cards.length;
            const totalVolume = cards.reduce((sum, c) => sum + c.balance, 0);
            const totalTxs = txs.length;

            return { totalCards, totalVolume, totalTxs, transactions: txs };
        } catch (error) {
            return { totalCards: 0, totalVolume: 0, totalTxs: 0, transactions: [] };
        }
    };

    return (
        <ApiContext.Provider value={{ topupCard, payProduct, fetchCard, fetchProducts, fetchStats }}>
            {children}
        </ApiContext.Provider>
    );
};

export const useApi = () => useContext(ApiContext);
