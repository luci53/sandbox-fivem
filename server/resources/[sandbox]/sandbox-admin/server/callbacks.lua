PER_PAGE = 10

function RegisterCallbacks()
    if RegisterDoorlockCallbacks then
        RegisterDoorlockCallbacks()
    end
    
    exports["sandbox-base"]:RegisterServerCallback('Admin:GetPlayerList', function(source, data, cb)
        CreateThread(function()
            local player = exports['sandbox-base']:FetchSource(source)
            if player and player.Permissions:IsStaff() then
                local data = {}
                local activePlayers = exports['sandbox-base']:FetchAll()

                for k, v in pairs(activePlayers) do
                    if v ~= nil and v:GetData('AccountID') then
                        table.insert(data, {
                            Source = v:GetData('Source'),
                            Name = v:GetData('Name'),
                            AccountID = v:GetData('AccountID'),
                            Character = v:GetData('Character'),
                        })
                    end
                end
                cb(data)
            else
                cb(false)
            end
        end)
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:GetDisconnectedPlayerList', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsStaff() then
            local rDs = exports['sandbox-base']:GetRecentDisconnects()
            cb(rDs)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:GetPlayer', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsStaff() then
            local target = exports['sandbox-base']:FetchSource(data)

            if target then
                local staffGroupName = false
                if target.Permissions:IsStaff() then
                    local highestLevel = 0
                    for k, v in ipairs(target:GetData('Groups')) do
                        local group = exports['sandbox-base']:ConfigGetGroupById(tostring(v))
                        if group and (type(group.Permission) == 'table') then
                            if group.Permission.Level > highestLevel then
                                highestLevel = group.Permission.Level
                                staffGroupName = group.Name
                            end
                        end
                    end
                end

                local pPed = GetPlayerPed(target:GetData('Source'))
                local coords = GetEntityCoords(pPed)
                local inVehicle = GetVehiclePedIsIn(pPed, false)
                if inVehicle and inVehicle > 0 then
                    local ent = Entity(inVehicle)

                    local isDriver = GetPedInVehicleSeat(inVehicle, -1) == pPed

                    inVehicle = {
                        Entity = inVehicle,
                        VIN = ent.state.VIN,
                        Plate = GetVehicleNumberPlateText(inVehicle),
                        Make = ent.state.Make,
                        Model = ent.state.Model,
                        Driver = isDriver,
                    }
                end

                local char = exports['sandbox-characters']:FetchCharacterSource(data)

                local p = promise.new()
                local targetLicense = exports['sandbox-base']:GetPlayerLicense(data)
                MySQL.Async.fetchAll('SELECT * FROM characters WHERE License = @license AND SID != @sid', {
                    ['@license'] = targetLicense,
                    ['@sid'] = char and char:GetData("SID") or nil
                }, function(results)
                    if results and #results > 0 then
                        p:resolve(results)
                    else
                        p:resolve({})
                    end
                end)

                local chars = Citizen.Await(p)

                for i, char in ipairs(chars) do
                    if char.Jobs then
                        local success, parsed = pcall(json.decode, char.Jobs)
                        if success then
                            chars[i].Jobs = parsed
                        else
                            chars[i].Jobs = {}
                        end
                    else
                        chars[i].Jobs = {}
                    end
                end

                local tData = {
                    Source = target:GetData('Source'),
                    Name = target:GetData('Name'),
                    GameName = target:GetData('GameName'),
                    AccountID = target:GetData('AccountID'),
                    Identifier = target:GetData('Identifier'),
                    Discord = target:GetData("Discord"),
                    Mention = target:GetData("Mention"),
                    Avatar = target:GetData("Avatar"),
                    Level = target.Permissions:GetLevel(),
                    Groups = target:GetData('Groups'),
                    StaffGroup = staffGroupName,
                    Character = char and {
                        First = char:GetData('First'),
                        Last = char:GetData('Last'),
                        SID = char:GetData('SID'),
                        DOB = char:GetData('DOB'),
                        Phone = char:GetData('Phone'),
                        Jobs = char:GetData('Jobs'),
                        Coords = {
                            x = coords.x,
                            y = coords.y,
                            z = coords.z
                        }
                    } or false,
                    Characters = chars,
                    Vehicle = inVehicle,
                }

                cb(tData)
            else
                local rDs = exports['sandbox-base']:GetRecentDisconnects()
                for k, v in ipairs(rDs) do
                    if v.Source == data then
                        local tData = v

                        if tData.IsStaff then
                            local highestLevel = 0
                            for k, v in ipairs(tData.Groups) do
                                local group = exports['sandbox-base']:ConfigGetGroupById(tostring(v))
                                if group and (type(group.Permission) == 'table') then
                                    if group.Permission.Level > highestLevel then
                                        highestLevel = group.Permission.Level
                                        tData.StaffGroup = group.Name
                                    end
                                end
                            end
                        end

                        tData.Disconnected = true
                        tData.Reconnected = false

                        for k, v in pairs(exports['sandbox-base']:FetchAll()) do
                            if v:GetData('AccountID') == tData.AccountID then
                                tData.Reconnected = k
                            end
                        end

                        cb(tData)
                        return
                    end
                end

                cb(false)
            end
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:GetAllPlayersByCharacter', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsStaff() then
            local matchQuery = 'User IS NOT NULL'
            local params = {}

            if #data.term > 0 then
                matchQuery = matchQuery .. ' AND (SID = @term OR CONCAT(First, " ", Last) LIKE @term)'
                params['@term'] = '%' .. data.term .. '%'
            end

            local query = string.format([[
                SELECT * FROM characters
                WHERE %s
                ORDER BY SID DESC
                LIMIT @limit OFFSET @offset
            ]], matchQuery)

            params['@limit'] = PER_PAGE
            params['@offset'] = (data.page - 1) * PER_PAGE

            MySQL.Async.fetchAll(query, params, function(results)
                if results and #results > 0 then
                    local totalQuery = string.format([[
                        SELECT COUNT(*) as total FROM characters
                        WHERE %s
                    ]], matchQuery)

                    MySQL.Async.fetchAll(totalQuery, params, function(totalResults)
                        local totalPages = math.ceil((totalResults[1].total or 1) / PER_PAGE)
                        local data = {}

                        for k, v in ipairs(results) do
                            local isOnline = exports['sandbox-characters']:FetchByID(v.User)

                            if isOnline then
                                v.Online = isOnline:GetData("Source")
                            end

                            table.insert(data, v)
                        end

                        cb({
                            players = data,
                            pages = totalPages,
                        })
                    end)
                else
                    cb(false)
                end
            end)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:BanPlayer', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and data.targetSource and type(data.length) == "number" and type(data.reason) == "string" and data.length >= -1 and data.length <= 90 then
            if player.Permissions:IsAdmin() or (player.Permissions:IsStaff() and data.length > 0 and data.length <= 7) then
                cb(exports['sandbox-base']:PunishmentBanSource(data.targetSource, data.length, data.reason, source))
            else
                cb(false)
            end
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:KickPlayer', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and data.targetSource and type(data.reason) == "string" and player.Permissions:IsStaff() then
            cb(exports['sandbox-base']:PunishmentKick(data.targetSource, data.reason, source))
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:ActionPlayer', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and data.action and data.targetSource and player.Permissions:IsStaff() then
            local target = exports['sandbox-base']:FetchSource(data.targetSource)
            if target then
                local havePerms = player.Permissions:GetLevel() > target.Permissions:GetLevel()
                local notMe = player:GetData('Source') ~= target:GetData('Source')
                local wasSuccessful = false

                local targetChar = exports['sandbox-characters']:FetchCharacterSource(data.targetSource)
                if targetChar then
                    local playerPed = GetPlayerPed(player:GetData('Source'))
                    local targetPed = GetPlayerPed(target:GetData('Source'))
                    if data.action == 'bring' and havePerms and notMe then
                        local playerCoords = GetEntityCoords(playerPed)
                        exports['sandbox-pwnzor']:TempPosIgnore(target:GetData("Source"))
                        SetEntityCoords(targetPed, playerCoords.x, playerCoords.y, playerCoords.z + 1.0)

                        cb({
                            success = true,
                            message = 'Brought Successfully'
                        })

                        wasSuccessful = true
                    elseif data.action == 'goto' then
                        local targetCoords = GetEntityCoords(targetPed)
                        SetEntityCoords(playerPed, targetCoords.x, targetCoords.y, targetCoords.z + 1.0)

                        cb({
                            success = true,
                            message = 'Teleported To Successfully'
                        })

                        wasSuccessful = true
                    elseif data.action == 'heal' then
                        if (notMe or player.Permissions:IsAdmin()) then
                            exports["sandbox-base"]:ClientCallback(targetChar:GetData("Source"), "Damage:Heal", true)

                            cb({
                                success = true,
                                message = 'Healed Successfully'
                            })

                            wasSuccessful = true
                        else
                            cb({
                                success = false,
                                message = 'Can\'t Heal Yourself'
                            })
                        end
                    elseif data.action == 'attach' and (havePerms or player.Permissions:GetLevel() == 100) and notMe then
                        TriggerClientEvent('Admin:Client:Attach', source, target:GetData('Source'),
                            GetEntityCoords(targetPed), {
                                First = targetChar:GetData("First"),
                                Last = targetChar:GetData("Last"),
                                SID = targetChar:GetData("SID"),
                                Account = target:GetData("AccountID"),
                            })

                        cb({
                            success = true,
                            message = 'Attached Successfully'
                        })

                        wasSuccessful = true
                    elseif data.action == 'marker' and (havePerms or player.Permissions:GetLevel() == 100) then
                        local targetCoords = GetEntityCoords(targetPed)
                        TriggerClientEvent('Admin:Client:Marker', source, targetCoords.x, targetCoords.y)
                    else
                        cb({
                            success = false,
                            message = 'An error has occured due to similar permissions.'
                        })
                    end

                    if wasSuccessful then
                        exports['sandbox-base']:LoggerWarn(
                            "Admin",
                            string.format(
                                "%s [%s] Used Staff Action %s On %s [%s] - Character %s %s (%s)",
                                player:GetData("Name"),
                                player:GetData("AccountID"),
                                string.upper(data.action),
                                target:GetData("Name"),
                                target:GetData("AccountID"),
                                targetChar:GetData('First'),
                                targetChar:GetData('Last'),
                                targetChar:GetData('SID')
                            ),
                            {
                                console = true,
                                file = false,
                                database = true,
                                discord = {
                                    embed = true,
                                    type = "error",
                                    webhook = GetConvar("discord_admin_webhook", ''),
                                },
                            }
                        )
                    end
                    return
                end
            end
        end

        cb(false)
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:GetVehicleList', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsStaff() then
            local tData = {}
            local allVehicles = exports['sandbox-vehicles']:OwnedGetAllActive()
            for k, v in pairs(allVehicles) do
                local entityId = v:GetData("EntityId")
                local ent = Entity(entityId)
                if ent then
                    table.insert(tData, {
                        Entity = entityId,
                        VIN = ent.state.VIN,
                        Plate = GetVehicleNumberPlateText(entityId),
                        Make = ent.state.Make,
                        Model = ent.state.Model,
                        OwnerId = ent.state.Owner?.Id
                    })
                end
            end
            cb(tData)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:GetVehicle', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsStaff() and data and DoesEntityExist(data) then
            local ent = Entity(data)

            local vehicleCoords = GetEntityCoords(data)
            local vehicleHeading = GetEntityHeading(data)

            local vData = {
                Make = ent.state.Make,
                Model = ent.state.Model,
                VIN = ent.state.VIN,
                Owned = ent.state.Owned,
                Owner = ent.state.Owner,
                Plate = ent.state.Plate,
                Value = ent.state.Value,
                Entity = data,
                EntityModel = GetEntityModel(data),
                Coords = {
                    x = vehicleCoords.x,
                    y = vehicleCoords.y,
                    z = vehicleCoords.z,
                },
                Heading = vehicleHeading,
                Fuel = ent.state.Fuel,
                Damage = ent.state.Damage,
                DamagedParts = ent.state.DamagedParts,
            }

            cb(vData)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:VehicleAction', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and data.action and player.Permissions:IsAdmin() and data.target and DoesEntityExist(data.target) then
            local veh = Entity(data.target)
            local netOwner = NetworkGetEntityOwner(data.target)

            if data.action == "fuel" then
                veh.state.Fuel = 100
            elseif data.action == "delete" then
                exports['sandbox-vehicles']:Delete(data.target, function() end)
            elseif data.action == "locks" then
                veh.state.Locked = not veh.state.Locked

                SetVehicleDoorsLocked(data.target, veh.state.Locked and 2 or 1)

                cb({
                    success = true,
                    message = veh.state.Locked and "Vehicle Locked" or "Vehicle Unlocked",
                })

                return
            elseif data.action == "sitinside" then
                local pPed = GetPlayerPed(source)
                local currentVehicle = GetVehiclePedIsIn(pPed, false)
                if currentVehicle == data.target then
                    cb({
                        success = false,
                        message = "Already In Vehicle!",
                    })

                    return
                end

                for i = -1, (data.numSeats - 2) do
                    if GetPedInVehicleSeat(data.target, i) <= 0 then
                        local vehCoords = GetEntityCoords(data.target)

                        SetEntityCoords(pPed, vehCoords.x, vehCoords.y, vehCoords.z - 25.0, true, false, false, false)
                        Wait(300)
                        SetPedIntoVehicle(pPed, data.target, i)

                        break
                    end
                end
            else
                if netOwner > 0 then
                    if data.action == "explode" then
                        TriggerClientEvent("NetSync:Client:Execute", netOwner, "NetworkExplodeVehicle",
                            NetworkGetNetworkIdFromEntity(data.target), 1, 0)
                    elseif data.action == "repair" then
                        TriggerClientEvent("Vehicles:Client:Repair:Normal", netOwner,
                            NetworkGetNetworkIdFromEntity(data.target))
                    elseif data.action == "repair_full" then
                        TriggerClientEvent("Vehicles:Client:Repair:Full", netOwner,
                            NetworkGetNetworkIdFromEntity(data.target))
                    elseif data.action == "repair_engine" then
                        TriggerClientEvent("Vehicles:Client:Repair:Engine", netOwner,
                            NetworkGetNetworkIdFromEntity(data.target))
                    elseif data.action == "stall" then
                        TriggerClientEvent("Admin:Client:Stall", netOwner, NetworkGetNetworkIdFromEntity(data.target))
                    else
                        cb({
                            success = false,
                            message = "Unknown Action"
                        })

                        return
                    end
                else
                    cb({
                        success = false,
                        message = "Cannot Execute RPC Action on This Vehicle At This Time!"
                    })

                    return
                end
            end

            exports['sandbox-base']:LoggerWarn(
                "Admin",
                string.format(
                    "%s [%s] Used Vehicle Action %s on %s",
                    player:GetData("Name"),
                    player:GetData("AccountID"),
                    string.upper(data.action),
                    veh.state.VIN or "Unknown"
                ),
                {
                    console = true,
                    file = false,
                    database = true,
                    discord = {
                        embed = true,
                        type = "error",
                        webhook = GetConvar("discord_admin_webhook", ''),
                    },
                }
            )
            cb({
                success = true,
                message = "Success"
            })
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:CurrentVehicleAction', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and data.action and player.Permissions:IsAdmin() and player.Permissions:GetLevel() >= 90 then
            exports['sandbox-base']:LoggerWarn(
                "Admin",
                string.format(
                    "%s [%s] Used Vehicle Action %s",
                    player:GetData("Name"),
                    player:GetData("AccountID"),
                    string.upper(data.action)
                ),
                {
                    console = (player.Permissions:GetLevel() < 100),
                    file = false,
                    database = true,
                    discord = (player.Permissions:GetLevel() < 100) and {
                        embed = true,
                        type = "error",
                        webhook = GetConvar("discord_admin_webhook", ''),
                    } or false,
                }
            )
            cb(true)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:NoClip', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsStaff() then
            exports['sandbox-base']:LoggerWarn(
                "Admin",
                string.format(
                    "%s [%s] Used NoClip (State: %s)",
                    player:GetData("Name"),
                    player:GetData("AccountID"),
                    data?.active and 'On' or 'Off'
                ),
                {
                    console = true,
                    file = false,
                    database = true,
                    discord = {
                        embed = true,
                        type = "error",
                        webhook = GetConvar("discord_admin_webhook", ''),
                    },
                }
            )
            cb(true)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:UpdatePhonePerms', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player.Permissions:IsAdmin() then
            local char = exports['sandbox-characters']:FetchCharacterSource(data.target)
            if char ~= nil then
                local cPerms = char:GetData("PhonePermissions")
                cPerms[data.app][data.perm] = data.state
                char:SetData("PhonePermissions", cPerms)
                cb(true)
            else
                cb(false)
            end
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('Admin:ToggleInvisible', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsAdmin() then
            exports['sandbox-base']:LoggerWarn(
                "Admin",
                string.format(
                    "%s [%s] Used Invisibility",
                    player:GetData("Name"),
                    player:GetData("AccountID")
                ),
                {
                    console = true,
                    file = false,
                    database = true,
                    discord = {
                        embed = true,
                        type = "error",
                        webhook = GetConvar("discord_admin_webhook", ''),
                    },
                }
            )

            TriggerClientEvent('Admin:Client:Invisible', source)
            cb(true)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('GetServerConfig', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsAdmin() then
            cb({
                serverName = GetConvar('sv_hostname', 'FiveM Server'),
                maxPlayers = GetConvarInt('sv_maxclients', 64),
                queueEnabled = true,
                whitelistEnabled = false,
            })
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('UpdateServerConfig', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsAdmin() then
            exports['sandbox-base']:LoggerWarn(
                "Admin",
                string.format(
                    "%s [%s] Updated Server Configuration",
                    player:GetData("Name"),
                    player:GetData("AccountID")
                ),
                {
                    console = true,
                    file = false,
                    database = true,
                    discord = {
                        embed = true,
                        type = "error",
                        webhook = GetConvar("discord_admin_webhook", ''),
                    },
                }
            )
            cb({ success = true })
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('GetResourceList', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsAdmin() then
            local resources = {}
            local numResources = GetNumResources()
            
            for i = 0, numResources - 1 do
                local resName = GetResourceByFindIndex(i)
                if resName then
                    table.insert(resources, {
                        name = resName,
                        state = GetResourceState(resName),
                        type = 'Script',
                    })
                end
            end
            
            cb(resources)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('ResourceAction', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsAdmin() and data.resource and data.action then
            local action = data.action
            local resource = data.resource
            
            exports['sandbox-base']:LoggerWarn(
                "Admin",
                string.format(
                    "%s [%s] %s resource: %s",
                    player:GetData("Name"),
                    player:GetData("AccountID"),
                    string.upper(action),
                    resource
                ),
                {
                    console = true,
                    file = false,
                    database = true,
                    discord = {
                        embed = true,
                        type = "error",
                        webhook = GetConvar("discord_admin_webhook", ''),
                    },
                }
            )

            if action == 'start' then
                StartResource(resource)
            elseif action == 'stop' then
                StopResource(resource)
            elseif action == 'restart' then
                StopResource(resource)
                Wait(500)
                StartResource(resource)
            end
            
            cb({ success = true })
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('GetServerLogs', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsStaff() then
            local logs = {}
            cb(logs)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('GetBanList', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsAdmin() then
            MySQL.Async.fetchAll('SELECT * FROM punishments WHERE Type = @type ORDER BY Timestamp DESC LIMIT 100', {
                ['@type'] = 'ban'
            }, function(results)
                if results then
                    for k, v in ipairs(results) do
                        v.timestamp = v.Timestamp
                        v.length = v.Length
                        v.reason = v.Reason
                        v.bannedBy = v.Admin
                        v.identifier = v.Identifier
                        v.name = v.Name
                    end
                    cb(results)
                else
                    cb({})
                end
            end)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('UnbanPlayer', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsAdmin() and data.banId then
            exports['sandbox-base']:LoggerWarn(
                "Admin",
                string.format(
                    "%s [%s] Unbanned player (Ban ID: %s)",
                    player:GetData("Name"),
                    player:GetData("AccountID"),
                    data.banId
                ),
                {
                    console = true,
                    file = false,
                    database = true,
                    discord = {
                        embed = true,
                        type = "error",
                        webhook = GetConvar("discord_admin_webhook", ''),
                    },
                }
            )
            
            MySQL.Async.execute('DELETE FROM punishments WHERE _id = @id', {
                ['@id'] = data.banId
            }, function(affectedRows)
                cb({ success = affectedRows > 0 })
            end)
        else
            cb(false)
        end
    end)

    exports["sandbox-base"]:RegisterServerCallback('ExecuteCommand', function(source, data, cb)
        local player = exports['sandbox-base']:FetchSource(source)
        if player and player.Permissions:IsAdmin() and data.command then
            exports['sandbox-base']:LoggerWarn(
                "Admin",
                string.format(
                    "%s [%s] Executed command: %s",
                    player:GetData("Name"),
                    player:GetData("AccountID"),
                    data.command
                ),
                {
                    console = true,
                    file = false,
                    database = true,
                    discord = {
                        embed = true,
                        type = "error",
                        webhook = GetConvar("discord_admin_webhook", ''),
                    },
                }
            )
            
            ExecuteCommand(data.command)
            cb({ 
                success = true,
                output = string.format("Executed: %s", data.command)
            })
        else
            cb(false)
        end
    end)
end
