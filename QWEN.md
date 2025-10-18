# QWEN Delivery Project - Development Context

## Overview
This is a gas cylinder delivery tracking application called "Qwendelivery" that uses the BMAD (Business Model Architecture Development) method for agile AI-driven planning and development. The application is a real-time logistics tracking web application that allows users to order cooking gas cylinder refills and track their delivery in real-time.

The project leverages Traccar open source technology for GPS tracking. Reference implementation can be found at: https://github.com/testingappslokoja/qwendeliveryapp

## Project Type
This is a brownfield project (existing codebase) that leverages the BMAD Method for development. The core application is a logistics tracking system that uses Traccar for GPS tracking of delivery vehicles, with a Next.js frontend for user interaction.

## Technology Stack
- **Frontend Framework**: Next.js 15.5.4 with React 19.1.0
- **UI Library**: Tailwind CSS v4
- **Mapping**: Leaflet 1.9.4 with React-Leaflet v5.0.0
- **State Management**: React hooks (useState, useEffect, useCallback)
- **API Communication**: Custom Traccar API client
- **Type Safety**: TypeScript with shared types package
- **Database**: Traccar's built-in H2 (embedded database) for development
- **GPS Tracking**: Traccar open source technology (https://github.com/traccar/traccar)
- **Development Tool**: BMAD Method for planning and development

## Key Features
1. **User Authentication**: Registration, login, and password reset
2. **Cylinder Selection**: Dropdown with dynamic image display and pricing (₦1,650 per kg)
3. **Delivery Options**: Standard (₦1,500) and Express (₦2,000) delivery
4. **Multi-step Checkout**: Comprehensive flow including login, billing/shipping, order info, and payment
5. **Payment Methods**: Direct Bank Transfer (EFT) and Cash on Delivery
6. **Real-time Tracking**: Driver location tracking using Traccar open source technology (https://github.com/traccar/traccar)
7. **Order Status Updates**: Shows "Driver on the way to pick up," "Cylinder at gas branch," etc.

## BMAD Method Integration
The project uses the BMAD Method with these key components:
- **Agents**: PM (Product Manager), Architect, Scrum Master, Developer, QA (Test Architect), UX Expert, Business Analyst
- **Documentation**: Stored in `docs/` directory (PRD, Architecture, Stories, QA Assessments)
- **Workflows**: Greenfield and Brownfield development workflows
- **Quality Gates**: Managed by the Test Architect (Quinn) using risk assessment and quality gates

## Development Workflow
1. **Story Creation**: SM creates next story using `*draft` command
2. **Implementation**: Dev implements using `*develop-story` command
3. **Quality Assurance**: QA runs risk assessments, test design, and comprehensive reviews
4. **Documentation**: Architecture and PRD documents in the BMAD format

## Key Files and Structure
- `.bmad-core/` - Contains BMAD Method configuration, agents, templates, and workflows
- `docs/` - Project documentation (to be created with BMAD workflow)
- Core application files (not visible in initial scan but described in file.txt)

## Current State
The project is in early development stage with:
- Initial Next.js monorepo structure in place
- Two user stories defined and approved (fixing real-time map updates and implementing driver info pop-up)
- Existing setup that encountered and fixed SSR issues with Leaflet
- Traccar server integration for GPS tracking

## Building and Running
The application would be built and run using standard Next.js commands (not yet visible in the project but inferred from the tech stack):
- `npm run dev` for development
- `npm run build` for production build
- `npm run start` for production

## Development Conventions
- Follow BMAD Method for story creation and development workflows
- Use Traccar's REST API for device and position data
- Implement proper dynamic imports for map components to handle SSR issues
- Follow TypeScript best practices with shared types
- Use Tailwind CSS for styling with v4

## Traccar Integration
The application integrates with Traccar open source GPS tracking technology:
- **Reference Repository**: https://github.com/testingappslokoja/qwendeliveryapp
- **Traccar Server Version**: v6.10.0
- **Database**: Uses Traccar's built-in H2 embedded database (can be configured for MySQL, PostgreSQL, or MS SQL Server)
- **Features**: Real-time tracking, device management, route history, geofencing, events and alerts
- **API**: REST API for device and position data with session-based authentication

## Special Considerations
- SSR issues with Leaflet have been resolved using dynamic imports with ssr: false
- Authentication uses application/x-www-form-urlencoded content type for login requests
- Proper marker icon configuration for Next.js environment implemented
- Real-time tracking using Traccar open source technology