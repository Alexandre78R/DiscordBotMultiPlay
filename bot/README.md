# Discord Bot Platform

This project is a multi-faceted Discord bot platform designed to provide a robust and scalable solution for managing Discord interactions. The architecture is organized into distinct applications and packages, each serving a specific purpose.

## Project Structure

- **apps/bot-gateway/**: Contains the Discord client implementation, focusing on handling events and commands.
- **apps/api/**: Hosts the NestJS backend, providing REST and GraphQL APIs for external interactions.
- **apps/web/**: Includes the React/Next.js dashboard for admin functionalities, allowing for easy management of the bot.
- **packages/database/**: Contains the Prisma schema and client for database interactions, ensuring efficient data management.
- **packages/shared-types/**: Holds shared types, interfaces, and Data Transfer Objects (DTOs) used across the application for consistency.
- **packages/config/**: Manages environment variables and configuration loading to streamline application settings.

## Getting Started

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd discord-bot-platform
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the bot**:
   Navigate to the `apps/bot-gateway` directory and run:
   ```bash
   npm start
   ```

4. **Run the API**:
   Navigate to the `apps/api` directory and run:
   ```bash
   npm start
   ```

5. **Run the web dashboard**:
   Navigate to the `apps/web` directory and run:
   ```bash
   npm run dev
   ```

## Docker Support

To run the entire platform using Docker, ensure you have Docker installed and run:
```bash
docker-compose up
```

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for more details.