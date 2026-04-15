import os
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import GlobalAveragePooling2D, Dense, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam

# Model configuration
IMG_WIDTH = 224
IMG_HEIGHT = 224
BATCH_SIZE = 32
EPOCHS = 10
NUM_CLASSES = 6
DATASET_PATH = 'dataset'  # Expected to have 'train' and 'test' subdirectories

# Classes
CLASSES = [
    'cardboard_box',
    'paper_envelope',
    'plastic_mailer',
    'bubble_wrap',
    'thermocol',
    'plastic_tape'
]

def build_model():
    """Builds MobileNetV2 with transfer learning."""
    # Load MobileNetV2 pre-trained on ImageNet, without the top dense layers
    base_model = MobileNetV2(
        weights='imagenet',
        include_top=False,
        input_shape=(IMG_WIDTH, IMG_HEIGHT, 3)
    )
    
    # Freeze the base model to prevent weights from being updated during early training
    base_model.trainable = False
    
    # Add custom fully connected layers on top
    x = base_model.output
    x = GlobalAveragePooling2D()(x)
    x = Dropout(0.5)(x) # Dropout for regularization
    predictions = Dense(NUM_CLASSES, activation='softmax')(x)
    
    model = Model(inputs=base_model.input, outputs=predictions)
    
    # Compile the model
    model.compile(
        optimizer=Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    return model

def train():
    """Prepares data and trains the model."""
    train_dir = os.path.join(DATASET_PATH, 'train')
    test_dir = os.path.join(DATASET_PATH, 'test')
    
    if not os.path.exists(train_dir) or not os.path.exists(test_dir):
        print("Dataset not found. Please ensure the dataset exists in 'dataset/train' and 'dataset/test'.")
        print("Expected folder structure:")
        for c in CLASSES:
             print(f"  - dataset/train/{c}")
             print(f"  - dataset/test/{c}")
        return

    # 1. Image Preprocessing & Data Augmentation
    train_datagen = ImageDataGenerator(
        rescale=1./255,           # Normalization
        rotation_range=20,        # Data augmentation
        zoom_range=0.15,
        width_shift_range=0.2,
        height_shift_range=0.2,
        horizontal_flip=True,
        fill_mode='nearest'
    )
    
    test_datagen = ImageDataGenerator(rescale=1./255)
    
    # 2. Load dataset streams
    train_generator = train_datagen.flow_from_directory(
        train_dir,
        target_size=(IMG_WIDTH, IMG_HEIGHT),
        batch_size=BATCH_SIZE,
        class_mode='categorical'
    )
    
    validation_generator = test_datagen.flow_from_directory(
        test_dir,
        target_size=(IMG_WIDTH, IMG_HEIGHT),
        batch_size=BATCH_SIZE,
        class_mode='categorical'
    )
    
    print(f"Indices mapping: {train_generator.class_indices}")
    
    # 3. Build & train model
    model = build_model()
    model.summary()
    
    print("Starting training...")
    history = model.fit(
        train_generator,
        epochs=EPOCHS,
        validation_data=validation_generator
    )
    
    # 4. Save the trained model
    model.save('packaging_model.h5')
    print("Model saved to packaging_model.h5.")
    
    # Unfreeze and fine-tune (optional but good for reaching 88-95%)
    print("Fine-tuning remaining layers...")
    base_model = model.layers[0] # Try getting mobilenet wrapper if necessary
    for layer in model.layers:
         layer.trainable = True
         
    model.compile(
        optimizer=Adam(learning_rate=1e-5), # Lower learning rate
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    history_fine = model.fit(
        train_generator,
        epochs=EPOCHS,
        validation_data=validation_generator
    )
    
    # Overwrite with best model
    model.save('packaging_model.h5')
    print("Fine-tuned model saved to packaging_model.h5")

if __name__ == '__main__':
    train()
