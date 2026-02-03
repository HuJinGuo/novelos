#!/bin/bash
echo "Starting NovelOS Backend..."

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo "Java not found. Please install Java 17+."
    exit 1
fi

# Check if Maven is installed
if ! command -v mvn &> /dev/null; then
    echo "Maven not found. Please install Maven."
    exit 1
fi

# Build
echo "Building project..."
mvn clean package -DskipTests

# Run
echo "Running Application..."
java -jar target/novelos-backend-0.0.1-SNAPSHOT.jar
