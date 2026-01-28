#!/bin/bash

echo "Setting up MySQL database for INOLA project..."

# Import SQL file
docker exec -i huynhkiet-db-1 mysql -uroot -proot < database-setup.sql

echo "Database setup completed!"
echo ""
echo "Default admin account:"
echo "  Email: admin@inola.com"
echo "  Password: admin123"
