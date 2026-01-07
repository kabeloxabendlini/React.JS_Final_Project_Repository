import { db } from "../config/firebase-config";
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { useGetUserInfo } from "./useGetUserInfo";

export const useAddTransaction = () => {
  const { userID } = useGetUserInfo();
  const transactionCollectionRef = collection(db, "transactions");

  const addTransaction = async ({ description, transactionAmount, transactionType }) => {
    if (!userID) return;
    await addDoc(transactionCollectionRef, {
      userID,
      description,
      transactionAmount,
      transactionType,
      createdAt: serverTimestamp(),
    });
  };

  const updateTransaction = async ({ id, description, transactionAmount, transactionType }) => {
    if (!id) return;
    const transactionDoc = doc(db, "transactions", id);
    await updateDoc(transactionDoc, { description, transactionAmount, transactionType });
  };

  const deleteTransaction = async (id) => {
    if (!id) return;
    const transactionDoc = doc(db, "transactions", id);
    await deleteDoc(transactionDoc);
  };

  return { addTransaction, updateTransaction, deleteTransaction };
};
