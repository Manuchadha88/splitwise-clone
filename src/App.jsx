import { useState, useEffect } from "react";

function App() {
  const [name, setName] = useState("");

  const [people, setPeople] = useState(() => {
    return JSON.parse(localStorage.getItem("people")) || [];
  });

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");

  const [expenses, setExpenses] = useState(() => {
    return JSON.parse(localStorage.getItem("expenses")) || [];
  });

  const [selectedPeople, setSelectedPeople] = useState([]);

  useEffect(() => {
    localStorage.setItem("people", JSON.stringify(people));
  }, [people]);

  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);

  const addPerson = () => {
    if (name.trim() === "") return;
    setPeople([...people, name]);
    setName("");
  };

  const addExpense = () => {
    if (!amount || !paidBy || selectedPeople.length === 0) return;

    const newExpense = {
      description,
      amount: Number(amount),
      paidBy,
      participants: selectedPeople,
    };

    setExpenses([...expenses, newExpense]);
    setAmount("");
    setDescription("");
    setSelectedPeople([]);
  };

  const balances = {};

  people.forEach((person) => {
    balances[person] = 0;
  });

  expenses.forEach((exp) => {
    const split = exp.amount / exp.participants.length;

    exp.participants.forEach((person) => {
      if (person === exp.paidBy) {
        balances[person] += exp.amount - split;
      } else {
        balances[person] -= split;
      }
    });
  });

  const settlements = [];
  const creditors = [];
  const debtors = [];

  Object.entries(balances).forEach(([person, balance]) => {
    if (balance > 0) creditors.push({ person, amount: balance });
    if (balance < 0) debtors.push({ person, amount: -balance });
  });

  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const minAmount = Math.min(debtor.amount, creditor.amount);

    settlements.push({
      from: debtor.person,
      to: creditor.person,
      amount: minAmount,
    });

    debtor.amount -= minAmount;
    creditor.amount -= minAmount;

    if (debtor.amount === 0) i++;
    if (creditor.amount === 0) j++;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Splitwise Clone</h1>

      {/* Add People */}
      <div style={styles.card}>
        <h2>Add People</h2>
        <div style={styles.row}>
          <input
            style={styles.input}
            type="text"
            placeholder="Enter name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button style={styles.button} onClick={addPerson}>
            Add
          </button>
        </div>

        <ul>
          {people.map((person, index) => (
            <li key={index}>{person}</li>
          ))}
        </ul>
      </div>

      {/* Add Expense */}
      <div style={styles.card}>
        <h2>Add Expense</h2>

        <input
          style={styles.input}
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
          style={styles.input}
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <select
          style={styles.input}
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
        >
          <option value="">Who paid?</option>
          {people.map((person, index) => (
            <option key={index} value={person}>
              {person}
            </option>
          ))}
        </select>

        <h3>Split Between</h3>
        {people.map((person, index) => (
          <div key={index}>
            <input
              type="checkbox"
              checked={selectedPeople.includes(person)}
              onChange={() => {
                if (selectedPeople.includes(person)) {
                  setSelectedPeople(
                    selectedPeople.filter((p) => p !== person)
                  );
                } else {
                  setSelectedPeople([...selectedPeople, person]);
                }
              }}
            />
            {person}
          </div>
        ))}

        <button style={styles.button} onClick={addExpense}>
          Add Expense
        </button>
      </div>

      {/* Balances */}
      <div style={styles.card}>
        <h2>Balances</h2>
        <ul>
          {Object.entries(balances).map(([person, balance]) => (
            <li key={person}>
              {person}: {balance}
            </li>
          ))}
        </ul>
      </div>

      {/* Settlements */}
      <div style={styles.card}>
        <h2>Who owes whom</h2>
        <ul>
          {settlements.map((s, index) => (
            <li key={index}>
              {s.from} owes {s.to} {s.amount}
            </li>
          ))}
        </ul>
      </div>

      {/* Expenses */}
      <div style={styles.card}>
        <h2>Expenses</h2>
        <ul>
          {expenses.map((exp, index) => (
            <li key={index}>
              {exp.description}: {exp.paidBy} paid {exp.amount}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "500px",
    margin: "auto",
    padding: "20px",
    fontFamily: "Arial",
  },
  title: {
    textAlign: "center",
  },
  card: {
    background: "#f4f4f4",
    padding: "15px",
    marginBottom: "20px",
    borderRadius: "10px",
  },
  input: {
    width: "100%",
    padding: "8px",
    marginBottom: "10px",
  },
  button: {
    padding: "8px 12px",
    cursor: "pointer",
  },
  row: {
    display: "flex",
    gap: "10px",
  },
};

export default App;