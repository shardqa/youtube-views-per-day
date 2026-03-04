APP_NAME := youtube-views-per-day
VERSION := $(shell sed -n 's/.*"version":[[:space:]]*"\([^"]*\)".*/\1/p' manifest.json | head -1)
DIST := dist
AMO_XPI := $(DIST)/$(APP_NAME)-$(VERSION)-amo.xpi
SRC := manifest.json styles.css content options
.PHONY: build clean rebuild amo amo-clean
build:
	rm -f $(APP_NAME).xpi
	zip -r $(APP_NAME).xpi $(SRC)
amo: amo-clean
	mkdir -p $(DIST)
	zip -r9 $(AMO_XPI) $(SRC)
amo-clean:
	rm -f $(AMO_XPI)
clean:
	rm -f $(APP_NAME).xpi
	rm -rf $(DIST)
rebuild: clean build
