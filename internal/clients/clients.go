package clients

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
)

type Server struct {
	Command string
	Args    []string
}

const name = "tadpole"

func ClaudeDesktopConfig(home string) string {
	switch runtime.GOOS {
	case "darwin":
		return filepath.Join(home, "Library", "Application Support", "Claude", "claude_desktop_config.json")
	case "windows":
		return filepath.Join(os.Getenv("APPDATA"), "Claude", "claude_desktop_config.json")
	default:
		return filepath.Join(home, ".config", "Claude", "claude_desktop_config.json")
	}
}

func CursorConfig(home string) string { return filepath.Join(home, ".cursor", "mcp.json") }

func CodexConfig(home string) string { return filepath.Join(home, ".codex", "config.toml") }

func RegisterJSON(path string, s Server) error {
	doc := map[string]any{}
	existing, err := os.ReadFile(path)
	switch {
	case errors.Is(err, os.ErrNotExist):
	case err != nil:
		return err
	default:
		if err := json.Unmarshal(existing, &doc); err != nil {
			return fmt.Errorf("%s is not valid JSON, so it was left unchanged: %w", path, err)
		}
		if err := backup(path, existing); err != nil {
			return err
		}
	}
	servers, _ := doc["mcpServers"].(map[string]any)
	if servers == nil {
		servers = map[string]any{}
	}
	servers[name] = map[string]any{"command": s.Command, "args": s.Args}
	doc["mcpServers"] = servers
	out, err := json.MarshalIndent(doc, "", "  ")
	if err != nil {
		return err
	}
	return write(path, append(out, '\n'))
}

func RegisterTOML(path string, s Server) error {
	existing, err := os.ReadFile(path)
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return err
	}
	if err == nil {
		if err := backup(path, existing); err != nil {
			return err
		}
	}
	block := tomlBlock(s)
	return write(path, []byte(replaceTOMLTable(string(existing), "[mcp_servers."+name+"]", block)))
}

func tomlBlock(s Server) string {
	args := make([]string, len(s.Args))
	for i, a := range s.Args {
		args[i] = strconv.Quote(a)
	}
	return fmt.Sprintf("[mcp_servers.%s]\ncommand = %s\nargs = [%s]\n", name, strconv.Quote(s.Command), strings.Join(args, ", "))
}

func replaceTOMLTable(doc, header, block string) string {
	lines := strings.SplitAfter(doc, "\n")
	start := -1
	for i, line := range lines {
		if strings.TrimSpace(line) == header {
			start = i
			break
		}
	}
	if start < 0 {
		if doc != "" && !strings.HasSuffix(doc, "\n") {
			doc += "\n"
		}
		if doc != "" {
			doc += "\n"
		}
		return doc + block
	}
	end := len(lines)
	for i := start + 1; i < len(lines); i++ {
		if strings.HasPrefix(strings.TrimSpace(lines[i]), "[") {
			end = i
			break
		}
	}
	rest := strings.Join(lines[end:], "")
	if rest != "" {
		rest = "\n" + rest
	}
	return strings.Join(lines[:start], "") + block + rest
}

func backup(path string, contents []byte) error {
	return os.WriteFile(path+".tadpole.bak", contents, 0o600)
}

func write(path string, contents []byte) error {
	if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
		return err
	}
	tmp := path + ".tadpole.tmp"
	if err := os.WriteFile(tmp, contents, 0o600); err != nil {
		return err
	}
	return os.Rename(tmp, path)
}
