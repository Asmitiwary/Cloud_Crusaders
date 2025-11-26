FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy application code
COPY . .

# Create upload directories
RUN mkdir -p uploads/certificates uploads/plans

# Expose port
EXPOSE 5000

# Start server
CMD ["npm", "start"]
