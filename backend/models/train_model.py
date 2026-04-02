import pandas as pd
from sklearn.tree import DecisionTreeClassifier
import pickle
import os

# Create dummy training data
# Columns: Traffic Density (0-100%), Distance (km), Estimated Time (mins)
# Target: Best Route (Route A, Route B, Route C)
data = {
    'traffic_density': [10, 20, 80, 50, 90, 15, 60, 85, 30, 95],
    'distance': [5, 5, 5, 12, 12, 20, 20, 20, 3, 3],
    'time': [10, 12, 25, 20, 45, 25, 35, 50, 5, 20],
    'best_route': ['Route A', 'Route A', 'Route B', 'Route A', 'Route C', 'Route A', 'Route B', 'Route C', 'Route A', 'Route B']
}

df = pd.DataFrame(data)

X = df[['traffic_density', 'distance', 'time']]
y = df['best_route']

# Initialize and train Decision Tree
clf = DecisionTreeClassifier(random_state=42)
clf.fit(X, y)

# Save the trained model
model_path = os.path.join(os.path.dirname(__file__), 'traffic_model.pkl')
with open(model_path, 'wb') as f:
    pickle.dump(clf, f)

print(f"Model successfully trained and saved to {model_path}")
