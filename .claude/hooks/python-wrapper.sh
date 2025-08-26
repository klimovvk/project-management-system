#!/bin/bash

# Cross-platform Python wrapper for Claude Code hooks
# Автоматически определяет доступную команду Python

if command -v python3 &> /dev/null; then
    python3 "$@"
elif command -v python &> /dev/null; then
    python "$@"
else
    echo "Error: Neither python nor python3 found in PATH" >&2
    exit 127
fi