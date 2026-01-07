import { useEffect, useState, useCallback } from "react";
import { query, collection, where, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../config/firebase-config";
import { useGetUserInfo } from "./useGetUserInfo";

export const useGetTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [transactionTotals, setTransactionTotals] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
  });

  const { userID } = useGetUserInfo();
  const transactionCollectionRef = collection(db, "transactions");

  // Fetch transactions in real-time
  const fetchTransactions = useCallback(() => {
    if (!userID) return;

    const q = query(
      transactionCollectionRef,
      where("userID", "==", userID),
      orderBy("createdAt")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let docs = [];
      let totalIncome = 0;
      let totalExpenses = 0;

      snapshot.forEach((doc) => {
        const data = doc.data();
        const id = doc.id;

        docs.push({ ...data, id });

        if (data.transactionType === "expense") {
          totalExpenses += Number(data.transactionAmount);
        } else {
          totalIncome += Number(data.transactionAmount);
        }
      });

      setTransactions(docs);
      setTransactionTotals({
        balance: totalIncome - totalExpenses,
        income: totalIncome,
        expenses: totalExpenses,
      });
    });

    return unsubscribe; // Cleanup
  }, [userID, transactionCollectionRef]);

  useEffect(() => {
    const unsubscribe = fetchTransactions();
    return () => unsubscribe && unsubscribe();
  }, [fetchTransactions]);

  return { transactions, transactionTotals, fetchTransactions };
};
