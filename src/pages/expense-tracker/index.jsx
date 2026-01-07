import { useState } from "react";
import { signOut } from "firebase/auth";
import { useAddTransaction } from "../../hooks/useAddTransaction";
import { useGetTransactions } from "../../hooks/useGetTransactions";
import { useGetUserInfo } from "../../hooks/useGetUserInfo";
import { useNavigate } from "react-router-dom";
import { auth } from "../../config/firebase-config";
import "./styles.css";

const ExpenseTracker = () => {
  const { addTransaction, updateTransaction, deleteTransaction } = useAddTransaction();
  const { transactions, transactionTotals } = useGetTransactions();
  const { name, profilePhoto } = useGetUserInfo();
  const navigate = useNavigate();

  const [description, setDescription] = useState("");
  const [transactionAmount, setTransactionAmount] = useState("");
  const [transactionType, setTransactionType] = useState("expense");
  const [editId, setEditId] = useState(null);

  const { balance, income, expenses } = transactionTotals;

  const resetForm = () => {
    setDescription("");
    setTransactionAmount("");
    setTransactionType("expense");
    setEditId(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (editId) {
      await updateTransaction({
        id: editId,
        description,
        transactionAmount: Number(transactionAmount),
        transactionType,
      });
    } else {
      await addTransaction({
        description,
        transactionAmount: Number(transactionAmount),
        transactionType,
      });
    }

    resetForm();
  };

  const handleEdit = (entry) => {
    setEditId(entry.id);
    setDescription(entry.description);
    setTransactionAmount(entry.transactionAmount);
    setTransactionType(entry.transactionType);
  };

  const handleDelete = async (id) => {
    await deleteTransaction(id);
    // No need to manually refresh; your useGetTransactions hook listens to Firestore
    if (editId === id) resetForm();
  };

  const signUserOut = async () => {
    try {
      await signOut(auth);
      localStorage.clear();
      navigate("/");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="expense-tracker">
      {profilePhoto && (
        <div className="profile">
          <img className="profile-photo" src={profilePhoto} alt={`${name}'s profile`} />
          <h2>{name}'s Expense Tracker</h2>
          <button className="sign-out-button" onClick={signUserOut}>
            Sign Out
          </button>
        </div>
      )}

      <div className="transactions">
        <div className="balance">
          <h3>Balance</h3>
          <h2 style={{ color: balance >= 0 ? "green" : "red" }}>
            ${Math.abs(balance)}
          </h2>
        </div>

        <div className="summary">
          <div className="income">
            <h4>Income</h4>
            <p>${income}</p>
          </div>
          <div className="expenses">
            <h4>Expenses</h4>
            <p>${expenses}</p>
          </div>
        </div>

        <form className="add-transaction" onSubmit={onSubmit}>
          <input
            type="text"
            placeholder="Description"
            value={description}
            required
            onChange={(e) => setDescription(e.target.value)}
          />
          <input
            type="number"
            placeholder="Amount"
            value={transactionAmount}
            required
            onChange={(e) => setTransactionAmount(e.target.value)}
          />
          <div>
            <input
              type="radio"
              id="expense"
              value="expense"
              checked={transactionType === "expense"}
              onChange={(e) => setTransactionType(e.target.value)}
            />
            <label htmlFor="expense">Expense</label>
            <input
              type="radio"
              id="income"
              value="income"
              checked={transactionType === "income"}
              onChange={(e) => setTransactionType(e.target.value)}
            />
            <label htmlFor="income">Income</label>
          </div>
          <button type="submit">{editId ? "Update" : "Add"} Transaction</button>
        </form>

        <ul className="list-group mt-3">
          {transactions.map((entry) => (
            <li
              key={entry.id}
              className={`list-group-item d-flex justify-content-between align-items-center ${
                entry.transactionType === "income"
                  ? "list-group-item-success"
                  : "list-group-item-danger"
              }`}
            >
              <span>
                {entry.description} - ${Number(entry.transactionAmount).toFixed(2)} ({entry.transactionType})
              </span>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  className="btn btn-sm btn-warning"
                  onClick={() => handleEdit(entry)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(entry.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ExpenseTracker;
