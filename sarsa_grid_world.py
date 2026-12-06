import random

# 1. Membuat lingkungan Grid World
rows, cols = 4, 5
start = (0, 0)
goal = (3, 4)

obstacles = {
    (1, 1), (1, 3), (2, 3)
}

# Daftar tindakan: atas, bawah, kiri, kanan
actions = [
    (-1, 0, "Atas"),
    (1, 0, "Bawah"),
    (0, -1, "Kiri"),
    (0, 1, "Kanan")
]

# 2. Inisialisasi Q-Table
Q = {}

def get_q(state, action):
    return Q.get((state, action), 0.0)

# 3. Memilih tindakan dengan epsilon-greedy
def choose_action(state, epsilon):
    if random.random() < epsilon:
        return random.randrange(len(actions))

    values = [get_q(state, a) for a in range(len(actions))]
    best_value = max(values)

    best_actions = [
        a for a, value in enumerate(values)
        if value == best_value
    ]

    return random.choice(best_actions)

# 4. Menentukan perpindahan robot
def move(state, action):
    dr, dc, _ = actions[action]

    next_state = (
        state[0] + dr,
        state[1] + dc
    )

    # Jika keluar grid atau terkena rintangan
    if (not 0 <= next_state[0] < rows
        or not 0 <= next_state[1] < cols
        or next_state in obstacles):
        return state, -5

    # Jika mencapai tujuan
    if next_state == goal:
        return next_state, 10

    # Reward setiap langkah
    return next_state, -1


# 5. Parameter SARSA
alpha = 0.1
gamma = 0.9
epsilon = 1.0
episodes = 3000

random.seed(42)

# 6. Proses pembelajaran SARSA
for episode in range(episodes):

    state = start
    action = choose_action(state, epsilon)

    for step in range(100):

        next_state, reward = move(state, action)

        # Jika tujuan tercapai
        if next_state == goal:
            target = reward
            Q[(state, action)] = (
                get_q(state, action)
                + alpha * (target - get_q(state, action))
            )
            break

        # Memilih tindakan berikutnya
        next_action = choose_action(next_state, epsilon)

        # Rumus pembaruan SARSA
        old_q = get_q(state, action)
        next_q = get_q(next_state, next_action)

        new_q = old_q + alpha * (
            reward + gamma * next_q - old_q
        )

        Q[(state, action)] = new_q

        # Berpindah ke state dan action berikutnya
        state = next_state
        action = next_action

    # Mengurangi eksplorasi secara bertahap
    epsilon = max(0.05, epsilon * 0.995)


# 7. Menampilkan jalur hasil pembelajaran
state = start
path = [state]

for _ in range(30):

    # Hanya memilih tindakan yang valid
    valid_actions = []

    for a in range(len(actions)):
        next_state, _ = move(state, a)

        if next_state != state:
            valid_actions.append(a)

    if not valid_actions:
        break

    best_action = max(
        valid_actions,
        key=lambda a: get_q(state, a)
    )

    state, _ = move(state, best_action)
    path.append(state)

    if state == goal:
        break

# 8. Menampilkan hasil
print("Jalur yang dipelajari robot:")
print(path)

print("\nBerhasil mencapai tujuan:", state == goal)
