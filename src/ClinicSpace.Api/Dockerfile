# Build stage
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restore first, so this layer is reused until the project file changes.
COPY src/ClinicSpace.Api/ClinicSpace.Api.csproj src/ClinicSpace.Api/
RUN dotnet restore src/ClinicSpace.Api/ClinicSpace.Api.csproj

COPY src/ClinicSpace.Api/ src/ClinicSpace.Api/
RUN dotnet publish src/ClinicSpace.Api/ClinicSpace.Api.csproj -c Release -o /app --no-restore

# Run stage
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app

# Time zone data, so the API can work out the current UK time.
RUN apt-get update \
    && apt-get install -y --no-install-recommends tzdata \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /app .
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "ClinicSpace.Api.dll"]