import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
from torchvision import datasets, transforms, models
import os
import sys

# Instructions:
# 1. Structure data as: train/dot, train/O, train/filled_o, etc.
# 2. Run: python train_symbol_classifier.py

def train_model(data_dir='data/train', save_path='best_symbol_model.pth'):
    if not os.path.exists(data_dir):
        print(f"Directory {data_dir} not found. Please create it with subfolders: dot, O, filled_o, X, slash, none")
        return

    # Data Augmentation
    transform = transforms.Compose([
        transforms.Resize((32, 32)),
        transforms.RandomRotation(15),
        transforms.ColorJitter(brightness=0.2, contrast=0.2), 
        transforms.RandomAffine(degrees=0, translate=(0.1, 0.1)),
        transforms.ToTensor(),
    ])

    dataset = datasets.ImageFolder(data_dir, transform=transform)
    dataloader = DataLoader(dataset, batch_size=32, shuffle=True)
    
    classes = dataset.classes
    print(f"Classes: {classes}")

    # Simple CNN
    model = nn.Sequential(
        nn.Conv2d(3, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
        nn.Flatten(),
        nn.Linear(32 * 8 * 8, 128), nn.ReLU(),
        nn.Linear(128, len(classes))
    )

    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)

    print("Starting training...")
    for epoch in range(10): # Short training for example
        running_loss = 0.0
        for inputs, labels in dataloader:
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            running_loss += loss.item()
        print(f"Epoch {epoch+1}, Loss: {running_loss/len(dataloader)}")

    # Save
    torch.save(model.state_dict(), save_path)
    print(f"Model saved to {save_path}")
    
    # Export ONNX
    dummy_input = torch.randn(1, 3, 32, 32)
    torch.onnx.export(model, dummy_input, "symbol_model.onnx")
    print("Exported to symbol_model.onnx")

if __name__ == '__main__':
    train_model()
